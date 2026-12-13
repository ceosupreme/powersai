-- One owner decision. No scheduling, spend approval, production dispatch or release.
-- The original booking remains authoritative until the publisher confirms a swap.
create or replace function public.hq_week_review(
  _slot uuid, _expected timestamptz, _action text, _piece uuid, _copy jsonb
) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  actor uuid := auth.uid();
  s public.content_slots%rowtype;
  c public.content_items%rowtype;
  booking public.content_placements%rowtype;
  fb public.content_placements%rowtype;
  latest_pick jsonb;
  custom boolean := _piece is null;
  media jsonb;
  decision jsonb;
  stamp timestamptz;
  today date;
begin
  if actor is null or public.has_role(actor, 'admin') is not true then
    raise exception 'Admin only' using errcode = '42501';
  end if;
  if _action is null or _action not in ('pick','draft','approve') or (custom and _action='approve')
     or jsonb_typeof(_copy) is distinct from 'object' or _copy = '{}'::jsonb then
    raise exception 'Missing decision or post';
  end if;
  if exists (
    select 1 from jsonb_each(_copy) e
    where jsonb_typeof(e.value) <> 'string'
       -- The owner can remove the overlay even when a previous draft had one.
       or ((_copy->>e.key) !~ '[^[:space:]]' and not (e.key='headline' and _copy->>e.key=''))
       or length(_copy->>e.key) > case when e.key='title' then 300 else 8000 end
       or case when _action='approve' then e.key not in ('version','caption')
               else e.key not in ('title','headline','caption','visual') end
  ) or ((_action='pick' or custom) and not (_copy ? 'title')) then
    raise exception 'Invalid review fields';
  end if;

  select * into s from public.content_slots where id=_slot for update;
  if not found or _expected is null or s.updated_at is distinct from _expected then
    raise exception 'Plan changed. Refresh before saving.';
  end if;
  if s.kind not in ('image','text') or s.slot_no <> 1 or s.state not in ('open','job_sent')
     or jsonb_typeof(s.history) is distinct from 'array'
     or jsonb_typeof(s.options) is distinct from 'array'
     or exists (select 1 from jsonb_array_elements(s.history) e
                where e->>'what' in ('protected_booking','observed_booking'))
     or s.exception is not null or not exists (
       select 1 from public.venues v
       join public.brand_kits k on k.project_id=v.id
       join public.content_slot_settings cfg on cfg.project_id=v.id
       where v.id=s.project_id and v.is_active and v.focus_status='active'
         and not k.archived and k.content_mode in ('baseline','growth')
         and cfg.kind=s.kind and cfg.per_week>0 and extract(isodow from s.post_date)::int=any(cfg.days)
     ) then
    raise exception 'Unavailable daily picture slot';
  end if;

  if not custom then
    select * into c from public.content_items
      where id=_piece and project_id=s.project_id for update;
    if not found or c.published_at is not null or c.stage in ('parked','published')
       or coalesce(c.format,'') not in ('post','image','photo','single_image','graphic','text','picture') then
      raise exception 'Unavailable picture';
    end if;
  end if;

  -- Match by the actual Facebook booking date. Reused inventory can have an older due date.
  begin
    select p.* into strict booking from public.content_placements p
      join public.content_items i on i.id=p.content_item_id and i.project_id=p.project_id
      where p.project_id=s.project_id and p.channel='facebook'
        and p.status in ('accepted_schedule','scheduled','published')
        and (p.scheduled_for at time zone 'America/Los_Angeles')::date=s.post_date
        and i.format in ('post','image','photo','single_image','graphic','text','picture')
      for share of p;
  exception
    when no_data_found then null;
    when too_many_rows then raise exception 'Multiple pictures booked. Reconcile the calendar first.';
  end;
  if booking.status='published' or booking.live_url is not null
     or nullif(booking.receipt->>'posted_no_link_at','') is not null then
    raise exception 'Picture already posted';
  end if;
  -- A draft or approval must never establish ownership over a different live booking.
  select e into latest_pick from jsonb_array_elements(s.history) with ordinality h(e,seq)
    where e->>'what'='week_pick' order by seq desc limit 1;
  if (_action <> 'approve' and (
      (s.state='job_sent' and booking.id is null) or (s.state='open' and s.locked_at is not null)))
    or (booking.id is not null and s.chosen_piece_id is distinct from booking.content_item_id and (
        s.chosen_by is distinct from 'owner' or s.chosen_piece_id is null
        or latest_pick->>'piece_id' is distinct from s.chosen_piece_id::text
        or latest_pick->>'prior_booking_id' is distinct from booking.id::text
        or latest_pick->>'prior_booking_piece_id' is distinct from booking.content_item_id::text))
    or (booking.id is null and latest_pick->>'prior_booking_id' is not null)
    or exists (select 1 from public.content_placements p
      where p.content_item_id=booking.content_item_id and p.channel='facebook'
        and p.status<>'withdrawn' and p.id<>booking.id) then
    raise exception 'Confirm the existing booking first';
  end if;
  -- hq_slot_find_open_job groups Pinterest with pictures and returns only one row.
  -- Check all matching work so a Pinterest-only task cannot hide an active Facebook job.
  if _action <> 'approve' and exists (
    select 1 from public.agent_handoffs h
    where h.status in ('new','claimed','active','needs_owner')
      and not (lower(coalesce(h.spec->>'platform','pinterest'))='pinterest'
        and lower(coalesce(h.spec->>'channel','pinterest'))='pinterest'
        and coalesce(h.spec->'platforms','["pinterest"]'::jsonb)='["pinterest"]'::jsonb
        and coalesce(h.spec->'channels','["pinterest"]'::jsonb)='["pinterest"]'::jsonb
        and (coalesce(h.spec->>'format','')='pin' or coalesce(h.spec ?| array['platform','channel','platforms','channels'], false)))
      and (h.id=s.job_id or h.spec->>'slot_id'=s.id::text
        or (h.kind='task' and h.content_item_id in (_piece,s.chosen_piece_id,booking.content_item_id))
        or ((s.project_id=h.venue_id or s.project_id=any(h.brand_ids))
            and h.spec->>'post_date'=s.post_date::text
            and (h.spec->>'slot_id' is null or h.spec->>'slot_id'=s.id::text)
            and (lower(coalesce(h.spec->>'plan_kind',h.spec->>'kind',h.spec->>'format'))
                 in ('image','picture','photo','pin','post','text','daily_post','single_image','graphic')
              or (coalesce(h.spec->>'plan_kind',h.spec->>'kind',h.spec->>'format') is null
                and (h.title ~* '\m(daily post|text post|audience-growth|picture|image|photo|feature)\M'
                  or h.spec->>'piece' ~* 'feature|picture|image|^(text|main|daily_post)$')))))
  ) then
    raise exception 'Work is in progress. Refresh before saving.';
  end if;

  if _action='approve' then
    -- Bind the approval to the item timestamp and the *placement* caption.
    -- A caption can change without updating the content item.
    if s.chosen_piece_id is distinct from _piece or c.stage not in ('ready','scheduled')
       or coalesce(c.brief #>> '{daily_post,post_status}','') not in ('ready','scheduled')
       or (_copy->>'version')::timestamptz is distinct from c.updated_at
       or c.updated_at is null then
      raise exception 'Refresh the finished post';
    end if;
    begin
      select p.* into strict fb from public.content_placements p
        where p.project_id=s.project_id and p.content_item_id=_piece
          and p.channel='facebook' and p.status <> 'withdrawn' for share;
    exception
      when no_data_found or too_many_rows then raise exception 'Confirm one Facebook destination';
    end;
    media := c.brief #> '{daily_post,media}';
    if (booking.id is not null and booking.content_item_id <> _piece and (
          fb.status is distinct from 'planned' or fb.platform_post_id is not null
          or c.stage is distinct from 'ready' or c.scheduled_at is not null
          or c.brief #>> '{daily_post,post_status}' is distinct from 'ready'
          or c.due_date is distinct from s.post_date))
       or fb.status not in ('planned','accepted_schedule','scheduled')
       or fb.live_url is not null or nullif(fb.receipt->>'posted_no_link_at','') is not null
       or (fb.scheduled_for is null and fb.status <> 'planned')
       or coalesce((fb.scheduled_for at time zone 'America/Los_Angeles')::date,c.due_date) is distinct from s.post_date
       or fb.receipt->>'caption' is null or fb.receipt->>'caption' is distinct from _copy->>'caption'
       or jsonb_typeof(media) is distinct from 'array' or jsonb_array_length(media) <> 1
       or media->0->>'kind' is distinct from 'image'
       or not (coalesce(media->0->>'drive_file_id','') ~ '^[A-Za-z0-9_-]{10,}$'
               or coalesce(media->0->>'url','') ~ '^https://[^/[:space:]]+/[^[:space:]]+$') then
      raise exception 'Verify the finished picture and caption for this date';
    end if;
  elsif not custom and (_action='pick' or s.chosen_piece_id is distinct from _piece) then
    if not exists (select 1 from jsonb_array_elements(s.options) o where o->>'piece_id'=_piece::text)
       or c.stage <> 'idea' or (c.due_date is not null and c.due_date<>s.post_date)
       or exists (select 1 from public.content_slots a where a.id<>s.id and a.chosen_piece_id=_piece
                    and a.state in ('open','job_sent'))
       or exists (select 1 from public.content_placements p where p.content_item_id=_piece and p.status<>'withdrawn') then
      raise exception 'Choose an available picture idea for this date';
    end if;
  end if;

  -- Recheck the deadline after waiting on locks. An approval only records what was seen.
  stamp := clock_timestamp();
  today := (stamp at time zone 'America/Los_Angeles')::date;
  if s.post_date not between today+1 and today+7
     or (_action <> 'approve' and (s.lock_at is null or stamp >= least(s.lock_at,public.hq_slot_lock_at(s.kind,s.post_date)))) then
    raise exception 'This date is closed for that decision';
  end if;
  -- Only a committed custom pick gets an idea. The slot lock and version check
  -- precede the insert, so a retry cannot leave a second, unassigned idea.
  if custom and _action='pick' then
    insert into public.content_items(project_id,title,format,stage,hook,created_by)
      values (s.project_id,_copy->>'title','post','idea',_copy->>'headline',actor)
      returning id into strict _piece;
    s.options := s.options || jsonb_build_array(_copy || jsonb_build_object(
      'piece_id',_piece,'source','owner','why','Your story'));
  end if;
  decision := jsonb_build_object(
    'what','week_'||_action,'piece_id',_piece,'copy',_copy,'at',stamp,'by',actor,
    'prior_piece_id',coalesce(s.chosen_piece_id,booking.content_item_id),
    'prior_booking_id',booking.id,'prior_booking_piece_id',booking.content_item_id
  );
  update public.content_slots set
    chosen_piece_id=case when _action='pick' then _piece else chosen_piece_id end,
    options=s.options,
    choice=case when _action<>'pick' then choice
      when exists (select 1 from jsonb_array_elements(s.options) o
                   where o->>'piece_id'=_piece::text and o->>'source'='owner') then 'own'
      when recommended_piece_id=_piece then 'recommended' else 'alternative' end,
    chosen_by=case when _action='pick' then 'owner' else chosen_by end,
    chosen_at=case when _action='pick' then stamp else chosen_at end,
    history=coalesce(history,'[]'::jsonb)||jsonb_build_array(decision),
    updated_at=greatest(stamp,s.updated_at+interval '1 microsecond')
    where id=s.id returning updated_at into strict stamp;
  return jsonb_build_object('slot_id',s.id,'piece_id',_piece,'action',_action,'updated_at',stamp);
end;
$$;
revoke all on function public.hq_week_review(uuid,timestamptz,text,uuid,jsonb) from public, anon, service_role;
grant execute on function public.hq_week_review(uuid,timestamptz,text,uuid,jsonb) to authenticated;

-- Legacy pickers. Retain non-picture behavior and existing grants. Legacy callers
-- have no expected version, so they cannot safely save a daily picture decision.
CREATE OR REPLACE FUNCTION public.hq_choose_slot(_slot uuid, _piece uuid DEFAULT NULL::uuid, _own_title text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE sl public.content_slots%ROWTYPE; pid uuid := _piece; ch text;
  gp jsonb; spend_obj jsonb := NULL; hist_entry jsonb;
BEGIN
  SELECT * INTO sl FROM public.content_slots WHERE id=_slot FOR UPDATE;
  IF NOT FOUND OR NOT public.hq_slot_can_edit(sl.project_id) THEN RAISE EXCEPTION 'Slot not found'; END IF;
  IF sl.kind IN ('image','text') THEN RAISE EXCEPTION 'Open Plan the Week and refresh before saving this picture'; END IF;
  IF sl.state <> 'open' OR sl.lock_at <= now() THEN RAISE EXCEPTION 'This day is locked'; END IF;
  IF nullif(btrim(coalesce(_own_title,'')),'') IS NOT NULL THEN
    INSERT INTO public.content_items(project_id,title,format,stage,created_by,idea_evidence)
    VALUES (sl.project_id, left(btrim(_own_title),300), public.hq_slot_format(sl.kind), 'idea', auth.uid(), jsonb_build_object('source','owner_slot','at',now()))
    RETURNING id INTO pid; ch := 'own';
  ELSE
    IF pid IS NULL OR NOT EXISTS (SELECT 1 FROM public.content_items WHERE id=pid AND project_id=sl.project_id) THEN RAISE EXCEPTION 'Pick one of this brand''s ideas'; END IF;
    ch := CASE WHEN pid = sl.recommended_piece_id THEN 'recommended' ELSE 'alternative' END;
  END IF;

  IF sl.chosen_by = 'existing' AND sl.chosen_piece_id IS NOT NULL AND sl.chosen_piece_id IS DISTINCT FROM pid THEN
    UPDATE public.content_items
    SET stage = 'parked',
        brief = coalesce(brief, '{}'::jsonb) || jsonb_build_object('replaced_by_slot', _slot, 'replaced_at', now())
    WHERE id = sl.chosen_piece_id AND stage <> 'published';

    UPDATE public.content_placements
    SET status = 'withdrawn'
    WHERE content_item_id = sl.chosen_piece_id AND status NOT IN ('published', 'withdrawn');
  END IF;

  IF sl.kind = 'youtube' THEN
    SELECT generation_prompt INTO gp FROM public.content_items WHERE id = pid;
    spend_obj := jsonb_build_object(
      'tool', coalesce(gp->>'tool', sl.maker),
      'est_cost', gp->>'est_cost',
      'at', now(),
      'by', coalesce(auth.uid()::text, 'owner')
    );
  END IF;

  hist_entry := jsonb_strip_nulls(jsonb_build_object(
    'at', now(),
    'by', coalesce(auth.uid()::text,'owner'),
    'what', ch,
    'piece_id', pid,
    'spend_approved', spend_obj
  ));

  UPDATE public.content_slots SET chosen_piece_id=pid, choice=ch, chosen_by='owner', chosen_at=now(), updated_at=now(),
    history = history || jsonb_build_array(hist_entry)
  WHERE id=_slot;
  RETURN jsonb_strip_nulls(jsonb_build_object('slot_id',_slot,'piece_id',pid,'choice',ch,'spend_approved',spend_obj));
END $function$;
CREATE OR REPLACE FUNCTION public.hq_keep_recommended(_project uuid, _through date)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE n integer;
BEGIN
  IF NOT public.hq_slot_can_edit(_project) THEN RAISE EXCEPTION 'Brand not found'; END IF;
  UPDATE public.content_slots SET chosen_piece_id=recommended_piece_id, choice='recommended', chosen_by='owner', chosen_at=now(), updated_at=now(),
    history = history || jsonb_build_array(jsonb_build_object('at',now(),'by',coalesce(auth.uid()::text,'owner'),'what','recommended','piece_id',recommended_piece_id))
  WHERE project_id=_project AND post_date <= _through AND state='open' AND lock_at > now()
    AND kind NOT IN ('youtube','image','text')
    AND recommended_piece_id IS NOT NULL AND chosen_by IS DISTINCT FROM 'owner';
  GET DIAGNOSTICS n = ROW_COUNT; RETURN n;
END $function$;
revoke all on function public.hq_choose_slot(uuid,uuid,text), public.hq_keep_recommended(uuid,date) from public, anon;
grant execute on function public.hq_choose_slot(uuid,uuid,text), public.hq_keep_recommended(uuid,date) to authenticated, service_role;
