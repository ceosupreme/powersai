-- 1. Allow 'existing' as a slot choice value
ALTER TABLE public.content_slots DROP CONSTRAINT IF EXISTS content_slots_choice_check;
ALTER TABLE public.content_slots ADD CONSTRAINT content_slots_choice_check
  CHECK (choice IN ('recommended','alternative','own','auto','bank','existing'));

-- 2. Find an existing post (past idea stage, not parked) for a brand, date and kind
CREATE OR REPLACE FUNCTION public.hq_slot_existing_piece(_project uuid, _post_date date, _kind text, _exclude uuid DEFAULT NULL) RETURNS uuid
LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
  SELECT id
  FROM public.content_items
  WHERE project_id = _project
    AND due_date = _post_date
    AND stage NOT IN ('idea', 'parked')
    AND (_exclude IS NULL OR id <> _exclude)
    AND (
      (_kind = 'text' AND purpose_type = 'daily_post')
      OR (_kind = 'video' AND purpose_type IS DISTINCT FROM 'daily_post' AND format IN ('reel','short','video','youtube_short','tiktok'))
      OR (_kind = 'carousel' AND purpose_type IS DISTINCT FROM 'daily_post' AND format = 'carousel')
      OR (_kind = 'image' AND purpose_type IS DISTINCT FROM 'daily_post' AND format IN ('post','image','pin','graphic','photo'))
      OR (_kind = 'blog' AND purpose_type IS DISTINCT FROM 'daily_post' AND format IN ('article','blog'))
    )
  ORDER BY CASE stage WHEN 'published' THEN 1 WHEN 'scheduled' THEN 2 WHEN 'ready' THEN 3 ELSE 4 END, id
  LIMIT 1
$$;

-- 3. Find an existing open Agent Desk job for a brand, date and kind
CREATE OR REPLACE FUNCTION public.hq_slot_find_open_job(_project uuid, _post_date date, _kind text, _slot_id uuid) RETURNS uuid
LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
  SELECT id
  FROM public.agent_handoffs
  WHERE status IN ('new', 'claimed', 'active')
    AND (_project = venue_id OR _project = ANY(coalesce(brand_ids, ARRAY[]::uuid[])))
    AND (spec->>'slot_id' IS NULL OR spec->>'slot_id' = _slot_id::text)
    AND spec->>'post_date' = _post_date::text
    AND (
      (spec->>'plan_kind' IS NOT NULL AND lower(spec->>'plan_kind') = _kind)
      OR (spec->>'plan_kind' IS NULL AND spec->>'kind' IS NOT NULL AND lower(spec->>'kind') = _kind)
      OR (spec->>'plan_kind' IS NULL AND spec->>'kind' IS NULL AND spec->>'format' IS NOT NULL AND (
        (_kind = 'video' AND lower(spec->>'format') IN ('video','reel','short','youtube_short','tiktok'))
        OR (_kind = 'carousel' AND lower(spec->>'format') = 'carousel')
        OR (_kind = 'image' AND lower(spec->>'format') IN ('image','picture','photo','pin','post'))
        OR (_kind = 'text' AND lower(spec->>'format') IN ('text','daily_post','post'))
        OR (_kind = 'blog' AND lower(spec->>'format') IN ('blog','article'))
      ))
      OR (spec->>'plan_kind' IS NULL AND spec->>'kind' IS NULL AND spec->>'format' IS NULL AND (
        (_kind = 'video' AND (title ~* '\m(video|reel|short|shorts|tiktok)\M' OR coalesce(spec->>'piece','') ~* 'video|reel|short'))
        OR (_kind = 'carousel' AND (title ~* '\mcarousel\M' OR coalesce(spec->>'piece','') ~* 'carousel'))
        OR (_kind = 'blog' AND (title ~* '\m(blog|article)\M' OR coalesce(spec->>'piece','') ~* 'blog|article'))
        OR (_kind = 'image' AND (title ~* '\m(picture|image|photo|pin|feature)\M' OR coalesce(spec->>'piece','') ~* 'feature|picture|image'))
        OR (_kind = 'text' AND (title ~* '\m(daily post|text post|daily text|audience-growth)\M' OR coalesce(spec->>'piece','') IN ('text','main','daily_post')))
      ))
    )
  ORDER BY created_at ASC
  LIMIT 1
$$;

-- 4. Update hq_ensure_slots to adopt existing posts on creation and on open unpicked slots
CREATE OR REPLACE FUNCTION public.hq_ensure_slots(_days integer DEFAULT 9) RETURNS integer
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE s record; d date; n integer; made integer := 0; existing_id uuid;
  today date := (now() AT TIME ZONE 'America/Los_Angeles')::date;
BEGIN
  FOR s IN SELECT * FROM public.content_slot_settings WHERE per_week > 0 AND cardinality(days) > 0 LOOP
    FOR d IN SELECT generate_series(today + 1, today + greatest(1,least(_days,21)), interval '1 day')::date LOOP
      CONTINUE WHEN NOT (extract(isodow FROM d)::int = ANY (s.days));
      FOR n IN 1 .. greatest(1, ceil(s.per_week::numeric / cardinality(s.days))::int) LOOP
        CONTINUE WHEN public.hq_slot_lock_at(s.kind, d) <= now();
        existing_id := CASE WHEN n = 1 THEN public.hq_slot_existing_piece(s.project_id, d, s.kind) ELSE NULL END;
        INSERT INTO public.content_slots(project_id, post_date, kind, slot_no, lock_at, maker, backup_agent, chosen_piece_id, choice, chosen_by, chosen_at)
        VALUES (
          s.project_id, d, s.kind, n, public.hq_slot_lock_at(s.kind, d),
          public.hq_slot_agent(s.maker, d), public.hq_slot_backup(s.maker, s.backup_agent, d),
          existing_id,
          CASE WHEN existing_id IS NOT NULL THEN 'existing' END,
          CASE WHEN existing_id IS NOT NULL THEN 'existing' END,
          CASE WHEN existing_id IS NOT NULL THEN now() END
        )
        ON CONFLICT DO NOTHING;
        IF FOUND THEN made := made + 1; END IF;
      END LOOP;
    END LOOP;
  END LOOP;

  -- Adopt existing posts onto already-created open slots that haven't been picked by the owner
  UPDATE public.content_slots cs
  SET chosen_piece_id = ex.piece_id,
      choice = 'existing',
      chosen_by = 'existing',
      chosen_at = coalesce(cs.chosen_at, now()),
      updated_at = now()
  FROM (
    SELECT id, public.hq_slot_existing_piece(project_id, post_date, kind) AS piece_id
    FROM public.content_slots
    WHERE state = 'open' AND slot_no = 1 AND chosen_piece_id IS NULL
  ) ex
  WHERE cs.id = ex.id AND ex.piece_id IS NOT NULL;

  RETURN made;
END $$;

-- 5. Update hq_plan_slots to skip slots that already have an existing post past idea stage
CREATE OR REPLACE FUNCTION public.hq_plan_slots(_p jsonb) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE agent text := lower(coalesce(nullif(_p->>'agent',''),'planner')); it jsonb; o jsonb; brand uuid; sl public.content_slots%ROWTYPE;
  opts jsonb; pid uuid; existing_id uuid; rec integer; saved integer := 0; ideas integer := 0; prompts integer := 0; skipped jsonb := '[]'; i integer; d date; k text;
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
      existing_id := CASE WHEN sl.chosen_by = 'existing' AND sl.chosen_piece_id IS NOT NULL THEN sl.chosen_piece_id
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
        opts := opts || jsonb_build_array(jsonb_build_object('piece_id',pid,'title',(SELECT title FROM public.content_items WHERE id=pid),'why',left(coalesce(o->>'why',''),300)));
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

-- 6. Update hq_choose_slot: if owner replaces an adopted existing post before lock, park it and withdraw unpublished placements
CREATE OR REPLACE FUNCTION public.hq_choose_slot(_slot uuid, _piece uuid DEFAULT NULL, _own_title text DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE sl public.content_slots%ROWTYPE; pid uuid := _piece; ch text;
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

  UPDATE public.content_slots SET chosen_piece_id=pid, choice=ch, chosen_by='owner', chosen_at=now(), updated_at=now(),
    history = history || jsonb_build_array(jsonb_build_object('at',now(),'by',coalesce(auth.uid()::text,'owner'),'what',ch,'piece_id',pid))
  WHERE id=_slot;
  RETURN jsonb_build_object('slot_id',_slot,'piece_id',pid,'choice',ch);
END $$;

-- 7. Update hq_lock_due_slots: adopt existing posts (no job), or attach to existing open job instead of adding a duplicate
CREATE OR REPLACE FUNCTION public.hq_lock_due_slots() RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE sl public.content_slots%ROWTYPE; pid uuid; existing_id uuid; existing_jid uuid; ch text; c public.content_items%ROWTYPE; bname text; jid uuid; agent text; grok boolean;
  locked integer := 0; jobs integer := 0; attached integer := 0; adopted integer := 0; exc integer := 0; title text; instr text; kind_label text; spec_patch jsonb;
BEGIN
  IF NOT public.hq_slot_is_planner() THEN RAISE EXCEPTION 'Not allowed'; END IF;
  FOR sl IN SELECT * FROM public.content_slots WHERE state='open' AND lock_at <= now() ORDER BY lock_at FOR UPDATE SKIP LOCKED LOOP
    BEGIN
      -- 1) Adopt an existing post past idea stage unless the owner explicitly replaced it
      existing_id := CASE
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

      jid := NULL;
      IF sl.kind = 'blog' THEN
        instr := 'Blog slot: the existing blog run takes this idea for this post date; no separate job.';
      ELSE
        kind_label := CASE sl.kind WHEN 'text' THEN 'Daily post' WHEN 'image' THEN 'Picture' WHEN 'carousel' THEN 'Carousel' WHEN 'video' THEN 'Video' ELSE sl.kind END;
        title := coalesce(bname,'Brand') || ' · ' || kind_label || ' for ' || to_char(sl.post_date,'Dy Mon DD') || ': ' || coalesce(c.title,'best ready idea from the bank');
        instr := CASE WHEN pid IS NULL THEN 'No idea was planned for this slot. Take the best ready idea from this brand''s idea bank (highest idea score, preferring one with a saved generation_prompt), set content_item_id on this job to that idea, and make it.'
          ELSE 'Make this idea for this slot using the saved prompt. Follow the current brand kit, Who makes what (key:agent_roster) and the posting standards. Post through the existing flow.' END;
        IF grok THEN instr := instr || ' Grok makes this video: pass the prompt to Grok through its Drive brief (Grok Video Prompts). HQ''s Drive copy is waiting until Drive write access is granted.'; END IF;

        spec_patch := jsonb_strip_nulls(jsonb_build_object(
          'slot_id', sl.id::text, 'plan_kind', sl.kind, 'post_date', sl.post_date, 'maker', agent, 'chosen', ch,
          'idea', CASE WHEN pid IS NOT NULL THEN jsonb_build_object('id',c.id,'title',c.title,'hook',c.hook,'format',c.format,'purpose_type',c.purpose_type,'idea_score',c.idea_score) END,
          'prompt', c.generation_prompt->>'prompt',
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
  RETURN jsonb_build_object('locked',locked,'jobs',jobs,'attached',attached,'adopted',adopted,'exceptions',exc);
END $$;

-- 8. Update v_content_slots so adopted existing posts (past idea stage) display as Made
CREATE OR REPLACE VIEW public.v_content_slots WITH (security_invoker = true) AS
SELECT s.*, v.name AS brand_name,
  ci.title AS chosen_title, ci.stage AS chosen_stage, ri.title AS recommended_title,
  h.status AS job_status, h.to_agent AS job_agent,
  CASE
    WHEN s.state='exception' THEN 'exception'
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

-- 9. Add daily video slot (Muse, from key:agent_roster) for the remaining 20 active brands
INSERT INTO public.content_slot_settings(project_id, kind, per_week, days, maker, backup_agent, source)
SELECT bk.project_id, 'video', 7, '{1,2,3,4,5,6,7}', 'muse', NULL, 'agent_roster (daily video)'
FROM public.brand_kits bk
WHERE NOT coalesce(bk.archived, false)
ON CONFLICT (project_id, kind) DO NOTHING;

-- 10. Create the new video slots and adopt existing posts on all open slots
SELECT public.hq_ensure_slots(9);