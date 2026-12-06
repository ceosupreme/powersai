-- 1. Allow 'youtube' slot kind and 'expired' slot state
ALTER TABLE public.content_slot_settings DROP CONSTRAINT IF EXISTS content_slot_settings_kind_check;
ALTER TABLE public.content_slot_settings ADD CONSTRAINT content_slot_settings_kind_check
  CHECK (kind IN ('text','image','carousel','video','blog','youtube'));

ALTER TABLE public.content_slots DROP CONSTRAINT IF EXISTS content_slots_kind_check;
ALTER TABLE public.content_slots ADD CONSTRAINT content_slots_kind_check
  CHECK (kind IN ('text','image','carousel','video','blog','youtube'));

ALTER TABLE public.content_slots DROP CONSTRAINT IF EXISTS content_slots_state_check;
ALTER TABLE public.content_slots ADD CONSTRAINT content_slots_state_check
  CHECK (state IN ('open','job_sent','exception','cancelled','expired'));

-- 2. Pick-by date: 'youtube' is 10:00 AM Pacific, 5 days before post_date
CREATE OR REPLACE FUNCTION public.hq_slot_lock_at(_kind text, _post_date date) RETURNS timestamptz
LANGUAGE sql IMMUTABLE AS $$
  SELECT (((_post_date - CASE
    WHEN _kind = 'youtube' THEN 5
    WHEN _kind IN ('video','carousel') THEN 2
    ELSE 1 END)::timestamp + time '10:00') AT TIME ZONE 'America/Los_Angeles')
$$;

CREATE OR REPLACE FUNCTION public.hq_slot_format(_kind text) RETURNS text LANGUAGE sql IMMUTABLE AS $$
  SELECT CASE _kind
    WHEN 'carousel' THEN 'carousel'
    WHEN 'video' THEN 'reel'
    WHEN 'youtube' THEN 'video'
    WHEN 'blog' THEN 'article'
    ELSE 'post' END
$$;

-- 3. Extend hq_slot_put_prompt to also save outline, thumbnails, tool and est_cost in generation_prompt
CREATE OR REPLACE FUNCTION public.hq_slot_put_prompt(_piece uuid, _o jsonb, _agent text, _overwrite boolean) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE
  p text := nullif(btrim(coalesce(_o->>'prompt','')),'');
  has_yt boolean := (_o ? 'outline') OR (_o ? 'thumbnails') OR (_o ? 'tool') OR (_o ? 'est_cost');
BEGIN
  IF _piece IS NULL OR (p IS NULL AND NOT has_yt) THEN RETURN false; END IF;
  UPDATE public.content_items SET generation_prompt = jsonb_strip_nulls(
    coalesce(CASE WHEN _overwrite THEN '{}'::jsonb ELSE generation_prompt END, '{}'::jsonb) ||
    jsonb_build_object(
      'prompt', p,
      'author', coalesce(nullif(_o->>'author',''), _agent),
      'platform', _o->>'platform',
      'maker', _o->>'maker',
      'posting', _o->'posting',
      'references', _o->'references',
      'outline', _o->'outline',
      'thumbnails', _o->'thumbnails',
      'tool', nullif(btrim(coalesce(_o->>'tool','')),''),
      'est_cost', nullif(btrim(coalesce(_o->>'est_cost','')),''),
      'saved_at', now()
    ))
   WHERE id = _piece AND stage NOT IN ('published') AND (generation_prompt IS NULL OR _overwrite);
  RETURN FOUND;
END $$;

-- 4. Update hq_plan_slots to carry outline, thumbnails, tool and est_cost onto slot options for display
CREATE OR REPLACE FUNCTION public.hq_plan_slots(_p jsonb) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE agent text := lower(coalesce(nullif(_p->>'agent',''),'planner')); it jsonb; o jsonb; brand uuid; sl public.content_slots%ROWTYPE;
  opts jsonb; pid uuid; existing_id uuid; rec integer; saved integer := 0; ideas integer := 0; prompts integer := 0; skipped jsonb := '[]'; i integer; d date; k text;
  gp jsonb;
BEGIN
  IF NOT public.hq_slot_is_planner() THEN RAISE EXCEPTION 'Only HQ agents or an admin can plan slots'; END IF;
  PERFORM public.hq_ensure_slots(9);
  FOR it IN SELECT * FROM jsonb_array_elements(coalesce(_p->'slots','[]')) LOOP
    BEGIN
      brand := public.hq_slot_resolve_brand(coalesce(it->>'brand', it->>'brand_id', it->>'project_id'));
      k := lower(btrim(coalesce(it->>'kind','')));
      d := nullif(it->>'post_date','')::date;
      IF brand IS NULL OR d IS NULL OR k = '' THEN skipped := skipped || jsonb_build_object('item',it,'reason','brand, post_date and kind are required'); CONTINUE; END IF;
      SELECT * INTO sl FROM public.content_slots WHERE project_id=brand AND post_date=d AND kind=k AND slot_no=coalesce(nullif(it->>'slot_no','')::int,1) FOR UPDATE;
      IF NOT FOUND THEN skipped := skipped || jsonb_build_object('item',it,'reason','no slot: the brand setting does not ask for this kind on this day'); CONTINUE; END IF;
      IF sl.state <> 'open' OR sl.lock_at <= now() THEN skipped := skipped || jsonb_build_object('slot_id',sl.id,'reason','slot is locked'); CONTINUE; END IF;
      IF sl.chosen_by = 'owner' THEN skipped := skipped || jsonb_build_object('slot_id',sl.id,'reason','owner already picked'); CONTINUE; END IF;
      existing_id := CASE WHEN sl.kind = 'youtube' THEN NULL
                          WHEN sl.chosen_by = 'existing' AND sl.chosen_piece_id IS NOT NULL THEN sl.chosen_piece_id
                          WHEN sl.slot_no = 1 THEN public.hq_slot_existing_piece(sl.project_id, sl.post_date, sl.kind)
                          ELSE NULL END;
      IF existing_id IS NOT NULL THEN
        IF sl.chosen_piece_id IS DISTINCT FROM existing_id OR sl.chosen_by IS DISTINCT FROM 'existing' THEN
          UPDATE public.content_slots SET chosen_piece_id=existing_id, choice='existing', chosen_by='existing', chosen_at=coalesce(chosen_at,now()), updated_at=now() WHERE id=sl.id;
        END IF;
        skipped := skipped || jsonb_build_object('slot_id',sl.id,'reason','existing post already made','piece_id',existing_id);
        CONTINUE;
      END IF;
      opts := '[]'; i := 0;
      FOR o IN SELECT * FROM jsonb_array_elements(coalesce(it->'options','[]')) LOOP
        EXIT WHEN i >= 3;
        pid := NULL;
        IF coalesce(o->>'piece_id','') ~* '^[0-9a-f-]{36}$' THEN
          SELECT id INTO pid FROM public.content_items WHERE id=(o->>'piece_id')::uuid AND project_id=brand AND stage <> 'published';
        ELSIF nullif(btrim(coalesce(o->'new_idea'->>'title','')),'') IS NOT NULL THEN
          INSERT INTO public.content_items(project_id,title,hook,format,stage,purpose_type,idea_evidence)
          VALUES (brand, left(btrim(o->'new_idea'->>'title'),300), nullif(o->'new_idea'->>'hook',''), coalesce(nullif(o->'new_idea'->>'format',''), public.hq_slot_format(k)), 'idea',
            CASE WHEN o->'new_idea'->>'purpose_type' IN ('teach','entertain','story','community','proof','offer') THEN o->'new_idea'->>'purpose_type' END,
            jsonb_build_object('source','planning_run','agent',agent,'why',coalesce(o->>'why',o->'new_idea'->>'why'),'at',now()))
          RETURNING id INTO pid;
          ideas := ideas + 1;
        END IF;
        CONTINUE WHEN pid IS NULL OR opts @> jsonb_build_array(jsonb_build_object('piece_id',pid));
        IF public.hq_slot_put_prompt(pid, o, agent, false) THEN prompts := prompts + 1; END IF;
        SELECT generation_prompt INTO gp FROM public.content_items WHERE id=pid;
        opts := opts || jsonb_build_array(jsonb_strip_nulls(jsonb_build_object(
          'piece_id', pid,
          'title', (SELECT title FROM public.content_items WHERE id=pid),
          'why', nullif(left(coalesce(o->>'why',''),300),''),
          'outline', coalesce(o->'outline', gp->'outline'),
          'thumbnails', coalesce(o->'thumbnails', gp->'thumbnails'),
          'tool', coalesce(nullif(btrim(coalesce(o->>'tool','')),''), gp->>'tool'),
          'est_cost', coalesce(nullif(btrim(coalesce(o->>'est_cost','')),''), gp->>'est_cost')
        )));
        i := i + 1;
      END LOOP;
      IF jsonb_array_length(opts) = 0 THEN skipped := skipped || jsonb_build_object('slot_id',sl.id,'reason','no usable options'); CONTINUE; END IF;
      rec := least(greatest(coalesce(nullif(it->>'recommended','')::int,0),0), jsonb_array_length(opts)-1);
      UPDATE public.content_slots SET options=opts, recommended_piece_id=(opts->rec->>'piece_id')::uuid,
        chosen_piece_id = CASE WHEN chosen_by='owner' THEN chosen_piece_id END, choice = CASE WHEN chosen_by='owner' THEN choice END,
        planned_by=agent, planned_at=now(), updated_at=now(),
        history = history || jsonb_build_array(jsonb_build_object('at',now(),'by',agent,'what','planned','options',jsonb_array_length(opts)))
      WHERE id=sl.id;
      saved := saved + 1;
    EXCEPTION WHEN OTHERS THEN skipped := skipped || jsonb_build_object('item',it,'reason',SQLERRM);
    END;
  END LOOP;
  RETURN jsonb_build_object('slots_saved',saved,'ideas_created',ideas,'prompts_saved',prompts,'skipped',skipped);
END $$;

-- 5. Update hq_choose_slot: for 'youtube' slots, record spend_approved {tool, est_cost, at, by} in slot history
CREATE OR REPLACE FUNCTION public.hq_choose_slot(_slot uuid, _piece uuid DEFAULT NULL, _own_title text DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE sl public.content_slots%ROWTYPE; pid uuid := _piece; ch text;
  gp jsonb; spend_obj jsonb := NULL; hist_entry jsonb;
BEGIN
  SELECT * INTO sl FROM public.content_slots WHERE id=_slot FOR UPDATE;
  IF NOT FOUND OR NOT public.hq_slot_can_edit(sl.project_id) THEN RAISE EXCEPTION 'Slot not found'; END IF;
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
END $$;

-- 6. Keep all recommended must skip 'youtube' slots
CREATE OR REPLACE FUNCTION public.hq_keep_recommended(_project uuid, _through date) RETURNS integer
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE n integer;
BEGIN
  IF NOT public.hq_slot_can_edit(_project) THEN RAISE EXCEPTION 'Brand not found'; END IF;
  UPDATE public.content_slots SET chosen_piece_id=recommended_piece_id, choice='recommended', chosen_by='owner', chosen_at=now(), updated_at=now(),
    history = history || jsonb_build_array(jsonb_build_object('at',now(),'by',coalesce(auth.uid()::text,'owner'),'what','recommended','piece_id',recommended_piece_id))
  WHERE project_id=_project AND post_date <= _through AND state='open' AND lock_at > now()
    AND kind <> 'youtube'
    AND recommended_piece_id IS NOT NULL AND chosen_by IS DISTINCT FROM 'owner';
  GET DIAGNOSTICS n = ROW_COUNT; RETURN n;
END $$;

-- 7. Update hq_lock_due_slots: never auto-pick 'youtube'; roll once then expire; include spend_approved on owner-picked youtube jobs
CREATE OR REPLACE FUNCTION public.hq_lock_due_slots() RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE sl public.content_slots%ROWTYPE; pid uuid; existing_id uuid; existing_jid uuid; ch text; c public.content_items%ROWTYPE; bname text; jid uuid; agent text; grok boolean;
  locked integer := 0; jobs integer := 0; attached integer := 0; adopted integer := 0; rolled integer := 0; expired integer := 0; exc integer := 0;
  title text; instr text; kind_label text; spec_patch jsonb;
  already_rolled boolean; next_date date; next_id uuid; spend_obj jsonb; hold_long boolean;
BEGIN
  IF NOT public.hq_slot_is_planner() THEN RAISE EXCEPTION 'Not allowed'; END IF;
  SELECT coalesce((SELECT (value->>'enabled')::boolean FROM public.app_config WHERE key='hold_agent_long_videos'), true) INTO hold_long;

  FOR sl IN SELECT * FROM public.content_slots WHERE state='open' AND lock_at <= now() ORDER BY lock_at FOR UPDATE SKIP LOCKED LOOP
    BEGIN
      -- 0) Owner gate for 'youtube': never auto-pick, never write a job without owner's tap
      IF sl.kind = 'youtube' AND sl.chosen_by IS DISTINCT FROM 'owner' THEN
        SELECT EXISTS (
          SELECT 1 FROM jsonb_array_elements(coalesce(sl.history, '[]'::jsonb)) h
          WHERE h->>'what' = 'rolled_in'
        ) INTO already_rolled;

        IF NOT already_rolled AND jsonb_array_length(coalesce(sl.options, '[]'::jsonb)) > 0 THEN
          next_date := sl.post_date + 7;
          INSERT INTO public.content_slots(project_id, post_date, kind, slot_no, lock_at, maker, backup_agent)
          VALUES (sl.project_id, next_date, 'youtube', sl.slot_no, public.hq_slot_lock_at('youtube', next_date), sl.maker, sl.backup_agent)
          ON CONFLICT (project_id, post_date, kind, slot_no) DO NOTHING;

          SELECT id INTO next_id FROM public.content_slots
          WHERE project_id = sl.project_id AND post_date = next_date AND kind = 'youtube' AND slot_no = sl.slot_no
          FOR UPDATE;

          IF next_id IS NOT NULL THEN
            UPDATE public.content_slots
            SET options = CASE WHEN jsonb_array_length(coalesce(options, '[]'::jsonb)) = 0 THEN sl.options ELSE options END,
                recommended_piece_id = CASE WHEN jsonb_array_length(coalesce(options, '[]'::jsonb)) = 0 THEN sl.recommended_piece_id ELSE recommended_piece_id END,
                planned_by = coalesce(planned_by, sl.planned_by),
                planned_at = coalesce(planned_at, sl.planned_at),
                updated_at = now(),
                history = history || jsonb_build_array(jsonb_build_object(
                  'at', now(), 'by', 'hq', 'what', 'rolled_in',
                  'from_slot_id', sl.id, 'from_post_date', sl.post_date
                ))
            WHERE id = next_id AND state = 'open' AND chosen_by IS DISTINCT FROM 'owner';
          END IF;

          UPDATE public.content_slots
          SET state = 'expired', locked_at = now(), updated_at = now(),
              history = history || jsonb_build_array(jsonb_build_object(
                'at', now(), 'by', 'hq', 'what', 'rolled_out',
                'to_slot_id', next_id, 'to_post_date', next_date
              ))
          WHERE id = sl.id;
          rolled := rolled + 1;
        ELSE
          UPDATE public.content_slots
          SET state = 'expired', locked_at = now(), updated_at = now(),
              history = history || jsonb_build_array(jsonb_build_object(
                'at', now(), 'by', 'hq', 'what', 'expired',
                'note', CASE WHEN already_rolled THEN 'Untapped after rolling once; next week left for fresh options' ELSE 'Untapped at pick-by' END
              ))
          WHERE id = sl.id;
          expired := expired + 1;
        END IF;
        CONTINUE;
      END IF;

      -- 1) Adopt an existing post past idea stage unless the owner explicitly replaced it
      existing_id := CASE
        WHEN sl.kind = 'youtube' THEN NULL
        WHEN sl.chosen_by = 'existing' AND sl.chosen_piece_id IS NOT NULL THEN sl.chosen_piece_id
        WHEN sl.chosen_by IS DISTINCT FROM 'owner' AND sl.slot_no = 1 THEN public.hq_slot_existing_piece(sl.project_id, sl.post_date, sl.kind)
        ELSE NULL END;

      IF existing_id IS NOT NULL THEN
        UPDATE public.content_slots
        SET state='job_sent', job_id=NULL, chosen_piece_id=existing_id, choice='existing', chosen_by='existing',
            chosen_at=coalesce(chosen_at, now()), locked_at=now(), updated_at=now(),
            history = history || jsonb_build_array(jsonb_build_object('at',now(),'by','hq','what','adopted_existing','piece_id',existing_id))
        WHERE id=sl.id;
        adopted := adopted + 1;
        locked := locked + 1;
        CONTINUE;
      END IF;

      pid := coalesce(sl.chosen_piece_id, sl.recommended_piece_id);
      ch := CASE WHEN sl.chosen_piece_id IS NOT NULL THEN sl.choice WHEN pid IS NOT NULL THEN 'auto' ELSE 'bank' END;
      SELECT name INTO bname FROM public.venues WHERE id=sl.project_id;
      agent := sl.maker; grok := (agent = 'grok');
      IF agent IS NULL OR agent NOT IN ('claude','chatgpt','muse','grok') THEN
        UPDATE public.content_slots SET state='exception', exception='No maker is set for this kind of post', locked_at=now(), updated_at=now() WHERE id=sl.id; exc := exc+1; CONTINUE;
      END IF;
      IF pid IS NULL AND NOT EXISTS (SELECT 1 FROM public.content_items WHERE project_id=sl.project_id AND stage='idea') THEN
        UPDATE public.content_slots SET state='exception', exception='This brand has no ideas in its bank', locked_at=now(), updated_at=now() WHERE id=sl.id; exc := exc+1; CONTINUE;
      END IF;
      IF pid IS NOT NULL THEN SELECT * INTO c FROM public.content_items WHERE id=pid; UPDATE public.content_items SET due_date=sl.post_date WHERE id=pid AND due_date IS NULL; ELSE c := NULL; END IF;

      spend_obj := NULL;
      IF sl.kind = 'youtube' THEN
        SELECT h->'spend_approved' INTO spend_obj
        FROM jsonb_array_elements(coalesce(sl.history, '[]'::jsonb)) h
        WHERE h ? 'spend_approved'
        ORDER BY h->>'at' DESC
        LIMIT 1;
        IF spend_obj IS NULL THEN
          spend_obj := jsonb_build_object(
            'tool', coalesce(c.generation_prompt->>'tool', sl.maker),
            'est_cost', c.generation_prompt->>'est_cost',
            'at', coalesce(sl.chosen_at, now()),
            'by', 'owner'
          );
        END IF;
      END IF;

      jid := NULL;
      IF sl.kind = 'blog' THEN
        instr := 'Blog slot: the existing blog run takes this idea for this post date; no separate job.';
      ELSE
        kind_label := CASE sl.kind WHEN 'text' THEN 'Daily post' WHEN 'image' THEN 'Picture' WHEN 'carousel' THEN 'Carousel' WHEN 'video' THEN 'Video' WHEN 'youtube' THEN 'Long YouTube video' ELSE sl.kind END;
        title := coalesce(bname,'Brand') || ' · ' || kind_label || ' for ' || to_char(sl.post_date,'Dy Mon DD') || ': ' || coalesce(c.title,'best ready idea from the bank');
        instr := CASE WHEN pid IS NULL THEN 'No idea was planned for this slot. Take the best ready idea from this brand''s idea bank (highest idea score, preferring one with a saved generation_prompt), set content_item_id on this job to that idea, and make it.'
          ELSE 'Make this idea for this slot using the saved prompt. Follow the current brand kit, Who makes what (key:agent_roster) and the posting standards. Post through the existing flow.' END;
        IF grok THEN instr := instr || ' Grok makes this video: pass the prompt to Grok through its Drive brief (Grok Video Prompts). HQ''s Drive copy is waiting until Drive write access is granted.'; END IF;

        spec_patch := jsonb_strip_nulls(jsonb_build_object(
          'slot_id', sl.id::text, 'plan_kind', sl.kind, 'post_date', sl.post_date, 'maker', agent, 'chosen', ch,
          'idea', CASE WHEN pid IS NOT NULL THEN jsonb_build_object('id',c.id,'title',c.title,'hook',c.hook,'format',c.format,'purpose_type',c.purpose_type,'idea_score',c.idea_score) END,
          'prompt', c.generation_prompt->>'prompt',
          'outline', c.generation_prompt->'outline',
          'thumbnails', c.generation_prompt->'thumbnails',
          'tool', c.generation_prompt->>'tool',
          'est_cost', c.generation_prompt->>'est_cost',
          'spend_approved', spend_obj,
          'hold_for_owner_review', CASE WHEN sl.kind = 'youtube' THEN hold_long END,
          'posting', c.generation_prompt->'posting',
          'references', c.generation_prompt->'references',
          'pick_from_bank', (pid IS NULL)
        ));

        -- 2) Attach to an existing open Agent Desk job if one already exists for this brand, date, and kind
        existing_jid := public.hq_slot_find_open_job(sl.project_id, sl.post_date, sl.kind, sl.id);
        IF existing_jid IS NOT NULL THEN
          UPDATE public.agent_handoffs
          SET content_item_id = coalesce(content_item_id, pid),
              spec = coalesce(spec, '{}'::jsonb) || spec_patch
          WHERE id = existing_jid;
          jid := existing_jid;
          attached := attached + 1;
        ELSE
          INSERT INTO public.agent_handoffs(from_agent,to_agent,kind,title,venue_id,brand_ids,content_item_id,fallback_agent,due_at,spec)
          VALUES ('owner', CASE WHEN grok THEN 'muse' ELSE agent END, 'task', left(title,300), sl.project_id, ARRAY[sl.project_id], pid,
            CASE WHEN sl.backup_agent IN ('claude','chatgpt','muse') AND sl.backup_agent <> (CASE WHEN grok THEN 'muse' ELSE agent END) THEN sl.backup_agent END,
            (((sl.post_date - 1)::timestamp + time '18:00') AT TIME ZONE 'America/Los_Angeles'),
            jsonb_build_object('source','content_slot','instructions',instr) || spec_patch)
          RETURNING id INTO jid;
          jobs := jobs + 1;
        END IF;
      END IF;

      UPDATE public.content_slots SET state='job_sent', job_id=jid, chosen_piece_id=pid, choice=ch,
        chosen_by=coalesce(chosen_by, CASE WHEN pid IS NOT NULL THEN 'auto' END), chosen_at=coalesce(chosen_at, now()), locked_at=now(), updated_at=now(),
        drive_brief_status = CASE WHEN grok THEN 'waiting' END,
        drive_brief = CASE WHEN grok THEN jsonb_build_object('folder','Grok Video Prompts','file_name',coalesce(bname,'brand')||' '||sl.post_date||' video.txt','prompt',c.generation_prompt->>'prompt','idea',c.title) END,
        history = history || jsonb_build_array(jsonb_build_object('at',now(),'by','hq','what',CASE WHEN existing_jid IS NOT NULL THEN 'attached_job' ELSE 'locked' END,'choice',ch,'job_id',jid,'note',instr))
      WHERE id=sl.id;
      locked := locked + 1;
    EXCEPTION WHEN unique_violation THEN
      UPDATE public.content_slots SET state='job_sent', job_id=(SELECT id FROM public.agent_handoffs WHERE spec->>'slot_id'=sl.id::text), locked_at=now(), updated_at=now() WHERE id=sl.id;
    END;
  END LOOP;
  RETURN jsonb_build_object('locked',locked,'jobs',jobs,'attached',attached,'adopted',adopted,'rolled',rolled,'expired',expired,'exceptions',exc);
END $$;

-- 8. Update v_content_slots to include 'expired' display_state
CREATE OR REPLACE VIEW public.v_content_slots WITH (security_invoker = true) AS
SELECT s.*, v.name AS brand_name,
  ci.title AS chosen_title, ci.stage AS chosen_stage, ri.title AS recommended_title,
  h.status AS job_status, h.to_agent AS job_agent,
  CASE
    WHEN s.state='exception' THEN 'exception'
    WHEN s.state='expired' THEN 'expired'
    WHEN ci.stage='published' OR EXISTS (SELECT 1 FROM public.content_placements p WHERE p.content_item_id=s.chosen_piece_id AND p.status='published') THEN 'posted'
    WHEN ci.id IS NOT NULL AND ci.stage NOT IN ('idea','parked') THEN 'made'
    WHEN s.state='job_sent' AND h.status='done' THEN 'made'
    WHEN s.state='job_sent' THEN 'job_sent'
    WHEN s.chosen_by='owner' THEN 'picked'
    ELSE 'planned' END AS display_state
FROM public.content_slots s
LEFT JOIN public.venues v ON v.id=s.project_id
LEFT JOIN public.content_items ci ON ci.id=s.chosen_piece_id
LEFT JOIN public.content_items ri ON ri.id=s.recommended_piece_id
LEFT JOIN public.agent_handoffs h ON h.id=s.job_id;
GRANT SELECT ON public.v_content_slots TO authenticated, service_role;

-- 9. Default ON setting for holding finished agent-made long videos for owner review
INSERT INTO public.app_config(key, value)
VALUES ('hold_agent_long_videos', '{"enabled": true}'::jsonb)
ON CONFLICT (key) DO NOTHING;

-- 10. Seed weekly Saturday 'youtube' slot (per_week 1, maker 'muse') for the 10 brands with live YouTube channels
INSERT INTO public.content_slot_settings(project_id, kind, per_week, days, maker, backup_agent, source)
SELECT v.id, 'youtube', 1, '{6}', 'muse', NULL, 'youtube_channel_live (Dec 6, 2026)'
FROM public.venues v
WHERE v.name IN (
  'A Squared Studios',
  'Allmighty Supreme',
  'Big Paws Club',
  'Coastal Beauties',
  'Divine Duality',
  'San Diego Remix',
  'Sun Run Travel',
  'Supreme Survival',
  'Supreme Team Media',
  'Supreme Wellness'
)
ON CONFLICT (project_id, kind) DO NOTHING;

-- 11. Create the new 'youtube' slots
SELECT public.hq_ensure_slots(9);
