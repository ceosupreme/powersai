-- Create content: the Make button, the enforced long-video hold, and one shared job writer.
-- The lock run's body becomes hq_lock_slots_core(_only): the same statements, able to run for one slot.
-- It is built from the current definition so the two can never differ; hq_lock_due_slots() then calls it.
DO $do$
DECLARE src text; loop_old text := 'WHERE state=''open'' AND lock_at <= now() ORDER BY lock_at FOR UPDATE SKIP LOCKED LOOP';
  guard_old text := 'IF NOT public.hq_slot_is_planner() THEN RAISE EXCEPTION ''Not allowed''; END IF;';
BEGIN
  src := pg_get_functiondef('public.hq_lock_due_slots()'::regprocedure);
  IF position(loop_old in src) = 0 OR position(guard_old in src) = 0 THEN
    RAISE EXCEPTION 'hq_lock_due_slots no longer has the expected body; rebuild hq_lock_slots_core by hand';
  END IF;
  src := replace(src, 'public.hq_lock_due_slots()', 'public.hq_lock_slots_core(_only uuid DEFAULT NULL::uuid)');
  src := replace(src, guard_old, '');
  src := replace(src, loop_old, 'WHERE state=''open'' AND ((_only IS NULL AND lock_at <= now()) OR id = _only) ORDER BY lock_at FOR UPDATE SKIP LOCKED LOOP');
  EXECUTE src;
END $do$;

REVOKE ALL ON FUNCTION public.hq_lock_slots_core(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.hq_lock_slots_core(uuid) TO service_role;

-- The scheduled lock run keeps its name, its permission check and its result; it now calls the shared writer.
CREATE OR REPLACE FUNCTION public.hq_lock_due_slots() RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $fn$
BEGIN
  IF NOT public.hq_slot_is_planner() THEN RAISE EXCEPTION 'Not allowed'; END IF;
  RETURN public.hq_lock_slots_core(NULL);
END $fn$;

CREATE OR REPLACE FUNCTION public.hq_try_jsonb(_t text) RETURNS jsonb
LANGUAGE plpgsql IMMUTABLE AS $fn$
BEGIN RETURN _t::jsonb; EXCEPTION WHEN OTHERS THEN RETURN NULL; END $fn$;

-- Which slot kind a piece belongs to. Long videos are long_form, or video with a saved outline.
CREATE OR REPLACE FUNCTION public.hq_piece_kind(_format text, _purpose text, _gp jsonb) RETURNS text
LANGUAGE sql IMMUTABLE AS $fn$
  SELECT CASE
    WHEN _purpose = 'daily_post' THEN 'text'
    WHEN _format = 'long_form' OR (_format = 'video' AND coalesce(_gp,'{}'::jsonb) ? 'outline') THEN 'youtube'
    WHEN _format IN ('reel','short','video','youtube_short','tiktok') THEN 'video'
    WHEN _format = 'carousel' THEN 'carousel'
    WHEN _format IN ('post','image','pin','graphic','photo') THEN 'image'
    WHEN _format IN ('article','blog') THEN 'blog'
  END
$fn$;

-- A long video picked for a long-video day is not that day's daily video.
CREATE OR REPLACE FUNCTION public.hq_slot_existing_piece(_project uuid, _post_date date, _kind text, _exclude uuid DEFAULT NULL::uuid)
RETURNS uuid LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $fn$
  SELECT ci.id
  FROM public.content_items ci
  WHERE ci.project_id = _project
    AND ci.due_date = _post_date
    AND ci.stage NOT IN ('idea', 'parked')
    AND (_exclude IS NULL OR ci.id <> _exclude)
    AND NOT EXISTS (SELECT 1 FROM public.content_slots ys WHERE ys.kind = 'youtube' AND ys.chosen_piece_id = ci.id AND ys.state IN ('open','job_sent'))
    AND (
      (_kind = 'text' AND ci.purpose_type = 'daily_post')
      OR (_kind = 'video' AND ci.purpose_type IS DISTINCT FROM 'daily_post' AND ci.format IN ('reel','short','video','youtube_short','tiktok'))
      OR (_kind = 'carousel' AND ci.purpose_type IS DISTINCT FROM 'daily_post' AND ci.format = 'carousel')
      OR (_kind = 'image' AND ci.purpose_type IS DISTINCT FROM 'daily_post' AND ci.format IN ('post','image','pin','graphic','photo'))
      OR (_kind = 'blog' AND ci.purpose_type IS DISTINCT FROM 'daily_post' AND ci.format IN ('article','blog'))
    )
  ORDER BY CASE ci.stage WHEN 'published' THEN 1 WHEN 'scheduled' THEN 2 WHEN 'ready' THEN 3 ELSE 4 END, ci.id
  LIMIT 1
$fn$;

-- True when this brand, day and kind can still take this piece: no other piece for the day and a usable or missing slot.
CREATE OR REPLACE FUNCTION public.hq_make_day_free(_project uuid, _date date, _kind text, _piece uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $fn$
  SELECT (_kind = 'youtube' OR public.hq_slot_existing_piece(_project, _date, _kind, _piece) IS NULL)
    AND (
      EXISTS (SELECT 1 FROM public.content_slots s WHERE s.project_id=_project AND s.post_date=_date AND s.kind=_kind AND s.state='open'
              AND (s.chosen_by IS NULL OR s.chosen_by='owner' OR s.chosen_piece_id=_piece))
      OR NOT EXISTS (SELECT 1 FROM public.content_slots s WHERE s.project_id=_project AND s.post_date=_date AND s.kind=_kind AND s.state IN ('open','job_sent'))
    )
$fn$;

CREATE OR REPLACE FUNCTION public.hq_long_video_hold_on() RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $fn$
  SELECT coalesce((SELECT (value->>'enabled')::boolean FROM public.app_config WHERE key='hold_agent_long_videos'), true)
$fn$;

-- The one writer behind the Make button. No permission check here: callers check first.
CREATE OR REPLACE FUNCTION public.hq_make_piece_core(_piece uuid, _post_date date, _by uuid, _auto_next boolean DEFAULT false)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $fn$
DECLARE c public.content_items%ROWTYPE; k text; d date; today date := (now() AT TIME ZONE 'America/Los_Angeles')::date;
  sl public.content_slots%ROWTYPE; st public.content_slot_settings%ROWTYPE; mk text; bk text; open_job uuid; res jsonb; spend jsonb;
  jid uuid; created_slot boolean := false; nf date; i integer; ch text; n integer; bname text; job_created boolean; to_a text; prev_due date;
BEGIN
  SELECT * INTO c FROM public.content_items WHERE id=_piece FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'This idea could not be found'; END IF;
  SELECT id INTO open_job FROM public.agent_handoffs
   WHERE content_item_id=_piece AND kind='task' AND status IN ('new','claimed','active','needs_owner')
     AND coalesce(spec->>'source','') <> 'content_studio'
   ORDER BY created_at LIMIT 1;
  IF open_job IS NOT NULL THEN RETURN jsonb_build_object('ok',true,'already',true,'job_id',open_job); END IF;
  IF c.stage <> 'idea' THEN RAISE EXCEPTION 'This piece has already been started'; END IF;
  k := public.hq_piece_kind(c.format, c.purpose_type, c.generation_prompt);
  IF k IS NULL OR k = 'text' THEN RAISE EXCEPTION 'This kind of piece is not made from Create content'; END IF;
  IF nullif(btrim(coalesce(c.generation_prompt->>'prompt','')),'') IS NULL THEN RAISE EXCEPTION 'This idea needs a saved prompt before it can be made'; END IF;
  IF k = 'youtube' AND (nullif(btrim(coalesce(c.generation_prompt->>'tool','')),'') IS NULL OR nullif(btrim(coalesce(c.generation_prompt->>'est_cost','')),'') IS NULL) THEN
    RAISE EXCEPTION 'This long video needs a named tool and cost before it can be made';
  END IF;
  prev_due := c.due_date;
  d := coalesce(_post_date, c.due_date, today + 1);
  IF d < today THEN
    IF _auto_next THEN d := today; ELSE RAISE EXCEPTION 'Choose today or a later day'; END IF;
  END IF;

  IF NOT public.hq_make_day_free(c.project_id, d, k, _piece) THEN
    nf := NULL;
    FOR i IN 1..30 LOOP
      IF public.hq_make_day_free(c.project_id, d + i, k, _piece) THEN nf := d + i; EXIT; END IF;
    END LOOP;
    IF _auto_next AND nf IS NOT NULL THEN d := nf;
    ELSE RETURN jsonb_build_object('ok',false,'reason','day_taken','post_date',d,'next_free',nf,'kind',k);
    END IF;
  END IF;

  SELECT * INTO sl FROM public.content_slots
   WHERE project_id=c.project_id AND post_date=d AND kind=k AND state='open'
     AND (chosen_by IS NULL OR chosen_by='owner' OR chosen_piece_id=_piece)
   ORDER BY slot_no LIMIT 1 FOR UPDATE;
  SELECT * INTO st FROM public.content_slot_settings WHERE project_id=c.project_id AND kind=k;
  mk := coalesce(sl.maker, public.hq_slot_agent(st.maker, d), lower(nullif(btrim(coalesce(c.generation_prompt->>'maker','')),'')));
  IF mk IS NULL OR mk NOT IN ('claude','chatgpt','muse','grok') THEN
    RAISE EXCEPTION 'No maker is set for this kind of piece. Set one on Who makes what first.';
  END IF;
  bk := coalesce(sl.backup_agent, public.hq_slot_backup(st.maker, st.backup_agent, d));
  spend := jsonb_strip_nulls(jsonb_build_object(
    'tool', coalesce(nullif(btrim(coalesce(c.generation_prompt->>'tool','')),''), mk),
    'est_cost', nullif(btrim(coalesce(c.generation_prompt->>'est_cost','')),''),
    'post_date', d, 'at', now(), 'by', coalesce(_by::text,'owner')));

  IF sl.id IS NULL THEN
    SELECT coalesce(max(slot_no),0)+1 INTO n FROM public.content_slots WHERE project_id=c.project_id AND post_date=d AND kind=k;
    INSERT INTO public.content_slots(project_id,post_date,kind,slot_no,lock_at,maker,backup_agent,history)
    VALUES (c.project_id, d, k, n, public.hq_slot_lock_at(k,d), mk, bk,
      jsonb_build_array(jsonb_build_object('at',now(),'by','hq','what','created_by_make')))
    RETURNING * INTO sl;
    created_slot := true;
  END IF;
  ch := CASE WHEN sl.recommended_piece_id = _piece THEN 'recommended'
             WHEN EXISTS (SELECT 1 FROM jsonb_array_elements(coalesce(sl.options,'[]'::jsonb)) o WHERE o->>'piece_id' = _piece::text) THEN 'alternative'
             ELSE 'own' END;
  UPDATE public.content_slots
     SET chosen_piece_id=_piece, choice=ch, chosen_by='owner', chosen_at=now(),
         maker=coalesce(maker,mk), backup_agent=coalesce(backup_agent,bk), updated_at=now(),
         history = history || jsonb_build_array(jsonb_build_object('at',now(),'by',coalesce(_by::text,'owner'),'what','make','piece_id',_piece,'spend_approved',spend))
   WHERE id=sl.id;
  -- Dated and past the idea stage, so HQ's "is there already a piece for this day" check finds it.
  UPDATE public.content_items SET due_date=d, stage=CASE WHEN k IN ('image','carousel') THEN 'design' ELSE 'script' END WHERE id=_piece;

  res := public.hq_lock_slots_core(sl.id);
  SELECT * INTO sl FROM public.content_slots WHERE id=sl.id;
  IF sl.state <> 'job_sent' THEN RAISE EXCEPTION '%', coalesce(sl.exception,'The job could not be written. Nothing was changed.'); END IF;
  jid := sl.job_id;
  job_created := coalesce((res->>'jobs')::integer,0) > 0;

  -- A blog article for a brand with no blog run gets its own job; brands with a blog run keep that run.
  IF jid IS NULL AND k = 'blog' AND st.id IS NULL THEN
    SELECT name INTO bname FROM public.venues WHERE id=c.project_id;
    INSERT INTO public.agent_handoffs(from_agent,to_agent,kind,title,venue_id,brand_ids,content_item_id,fallback_agent,due_at,spec)
    VALUES ('owner', CASE WHEN mk='grok' THEN 'muse' ELSE mk END, 'task',
      left(coalesce(bname,'Brand') || ' · Blog article for ' || to_char(d,'Dy Mon DD') || ': ' || c.title, 300),
      c.project_id, ARRAY[c.project_id], _piece, NULL,
      ((d::timestamp + time '18:00') AT TIME ZONE 'America/Los_Angeles'),
      jsonb_strip_nulls(jsonb_build_object('source','content_slot','slot_id',sl.id::text,'plan_kind','blog','post_date',d,'maker',mk,'chosen',ch,
        'instructions','Write this blog article from the saved prompt. Follow the current brand kit and the posting standards. Post through the existing flow.',
        'idea',jsonb_build_object('id',c.id,'title',c.title,'hook',c.hook,'format',c.format),
        'prompt',c.generation_prompt->>'prompt','posting',c.generation_prompt->'posting')))
    RETURNING id INTO jid;
    UPDATE public.content_slots SET job_id=jid WHERE id=sl.id;
    job_created := true;
  END IF;

  IF jid IS NOT NULL THEN
    UPDATE public.agent_handoffs
       SET spec = coalesce(spec,'{}'::jsonb) || jsonb_strip_nulls(jsonb_build_object('made_from','create_content','spend_approved',spend,
             'made_slot_created',created_slot,'job_created',job_created,'prev_due_date',prev_due)),
           content_item_id = coalesce(content_item_id, _piece),
           due_at = CASE WHEN job_created AND (due_at IS NULL OR due_at < now())
                         THEN ((d::timestamp + time '18:00') AT TIME ZONE 'America/Los_Angeles') ELSE due_at END
     WHERE id=jid
     RETURNING to_agent INTO to_a;
  END IF;
  RETURN jsonb_build_object('ok',true,'job_id',jid,'slot_id',sl.id,'post_date',d,'kind',k,'maker',coalesce(to_a,mk),
    'attached',coalesce((res->>'attached')::integer,0) > 0,'blog_run',(jid IS NULL),
    'hold',(k='youtube' AND public.hq_long_video_hold_on()),'spend_approved',spend);
END $fn$;
REVOKE ALL ON FUNCTION public.hq_make_piece_core(uuid,date,uuid,boolean) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.hq_make_piece_core(uuid,date,uuid,boolean) TO service_role;

-- The Make button. The owner's tap sends the job. Anyone else on a long video or a piece with a saved cost asks the owner instead.
CREATE OR REPLACE FUNCTION public.hq_make_piece(_piece uuid, _post_date date DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $fn$
DECLARE c public.content_items%ROWTYPE; k text; card uuid; open_job uuid; bname text; d date;
  today date := (now() AT TIME ZONE 'America/Los_Angeles')::date; kind_label text;
BEGIN
  SELECT * INTO c FROM public.content_items WHERE id=_piece;
  IF NOT FOUND OR NOT public.hq_slot_can_edit(c.project_id) THEN RAISE EXCEPTION 'This idea could not be found'; END IF;
  IF public.has_role(auth.uid(),'admin') THEN
    RETURN public.hq_make_piece_core(_piece, _post_date, auth.uid(), false);
  END IF;
  k := public.hq_piece_kind(c.format, c.purpose_type, c.generation_prompt);
  IF k = 'youtube' OR nullif(btrim(coalesce(c.generation_prompt->>'est_cost','')),'') IS NOT NULL THEN
    SELECT id INTO open_job FROM public.agent_handoffs
     WHERE content_item_id=_piece AND kind='task' AND status IN ('new','claimed','active','needs_owner') AND coalesce(spec->>'source','') <> 'content_studio' LIMIT 1;
    IF open_job IS NOT NULL THEN RETURN jsonb_build_object('ok',true,'already',true,'job_id',open_job); END IF;
    IF c.stage <> 'idea' THEN RAISE EXCEPTION 'This piece has already been started'; END IF;
    d := coalesce(_post_date, c.due_date, today + 1);
    IF d < today THEN RAISE EXCEPTION 'Choose today or a later day'; END IF;
    SELECT a.id INTO card FROM public.action_items a
     WHERE a.source='your_ok' AND a.venue_id=c.project_id AND a.approval_status='Pending' AND a.status <> 'Done'
       AND public.hq_try_jsonb(a.facts)->>'kind'='make' AND public.hq_try_jsonb(a.facts)->>'piece_id'=_piece::text
     LIMIT 1;
    IF card IS NULL THEN
      SELECT name INTO bname FROM public.venues WHERE id=c.project_id;
      kind_label := CASE k WHEN 'youtube' THEN 'long video' WHEN 'video' THEN 'Short or Reel' WHEN 'image' THEN 'picture post' WHEN 'carousel' THEN 'carousel' WHEN 'blog' THEN 'blog article' ELSE 'piece' END;
      INSERT INTO public.action_items(bar_id,venue_id,title,detail,insight_summary,facts,source,status,approval_status,priority,owner_kind,is_manual,estimated_minutes)
      VALUES (c.project_id, c.project_id, left('Approve making: ' || c.title, 300),
        'A brand helper asks to make this ' || kind_label || ' for ' || coalesce(bname,'this brand') || '.' || E'\n'
          || 'Tool: ' || coalesce(nullif(btrim(coalesce(c.generation_prompt->>'tool','')),''),'not named') || E'\n'
          || 'Cost: ' || coalesce(nullif(btrim(coalesce(c.generation_prompt->>'est_cost','')),''),'not named') || E'\n'
          || 'Posts: ' || to_char(d,'Dy Mon DD') || E'\n'
          || 'Approve sends the job to the maker right away and records your spend yes. Not now closes the request.',
        'Your approval is the spend yes for the tool and cost shown.',
        jsonb_build_object('kind','make','piece_id',_piece,'post_date',d,'requested_by',auth.uid(),
          'links',jsonb_build_object('Open the idea','/content-studio?brand=' || c.project_id || '&item=' || _piece))::text,
        'your_ok','Open','Pending','P2-High','owner',true,2)
      RETURNING id INTO card;
    END IF;
    RETURN jsonb_build_object('ok',true,'requested',true,'card_id',card,'post_date',d);
  END IF;
  RETURN public.hq_make_piece_core(_piece, _post_date, auth.uid(), false);
END $fn$;
REVOKE ALL ON FUNCTION public.hq_make_piece(uuid,date) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.hq_make_piece(uuid,date) TO authenticated, service_role;

-- The owner's Approve on a helper's request sends the job. Only an admin's approval counts.
CREATE OR REPLACE FUNCTION public.hq_make_request_approved() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $fn$
DECLARE f jsonb; r jsonb;
BEGIN
  IF NEW.source = 'your_ok' AND NEW.approval_status = 'Approved' AND OLD.approval_status IS DISTINCT FROM 'Approved' THEN
    f := public.hq_try_jsonb(NEW.facts);
    IF f->>'kind' = 'make' AND f->>'piece_id' IS NOT NULL THEN
      IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Only the owner can approve this request'; END IF;
      r := public.hq_make_piece_core((f->>'piece_id')::uuid, nullif(f->>'post_date','')::date, auth.uid(), true);
      IF NOT coalesce((r->>'ok')::boolean,false) THEN RAISE EXCEPTION 'No free day was found for this piece. Open it in Create content and choose a day.'; END IF;
      NEW.completion_notes := concat_ws(E'\n', nullif(NEW.completion_notes,''),
        CASE WHEN r->>'job_id' IS NOT NULL THEN 'Job sent to ' || coalesce(r->>'maker','the maker') || ' for ' || coalesce(r->>'post_date','the chosen day') || '.'
             ELSE 'Sent to the blog run for ' || coalesce(r->>'post_date','the chosen day') || '.' END);
    END IF;
  END IF;
  RETURN NEW;
END $fn$;
DROP TRIGGER IF EXISTS hq_make_request_approved_trg ON public.action_items;
CREATE TRIGGER hq_make_request_approved_trg BEFORE UPDATE OF approval_status ON public.action_items
FOR EACH ROW EXECUTE FUNCTION public.hq_make_request_approved();

-- Undo, only for a job the Make button wrote and the maker has not started.
CREATE OR REPLACE FUNCTION public.hq_cancel_made_piece(_job uuid) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $fn$
DECLARE h public.agent_handoffs%ROWTYPE; sid uuid;
BEGIN
  SELECT * INTO h FROM public.agent_handoffs WHERE id=_job FOR UPDATE;
  IF NOT FOUND OR h.venue_id IS NULL OR NOT public.hq_slot_can_edit(h.venue_id) THEN RAISE EXCEPTION 'This job could not be found'; END IF;
  IF coalesce(h.spec->>'made_from','') <> 'create_content' THEN RAISE EXCEPTION 'This job was not started from Create content. Cancel it on the Agent Desk.'; END IF;
  IF NOT coalesce((h.spec->>'job_created')::boolean,false) THEN RAISE EXCEPTION 'This piece was added to a job the maker already had. Cancel it on the Agent Desk.'; END IF;
  IF h.status <> 'new' THEN RAISE EXCEPTION 'The maker has already started. Cancel it on the Agent Desk.'; END IF;
  sid := nullif(h.spec->>'slot_id','')::uuid;
  UPDATE public.agent_handoffs
     SET status='cancelled',
         spec = (spec - 'slot_id') || jsonb_build_object('cancelled_slot_id', sid),
         notes = concat_ws(E'\n', nullif(notes,''), 'Cancelled from Create content before the maker started.')
   WHERE id=_job;
  IF sid IS NOT NULL THEN
    UPDATE public.content_slots
       SET state = CASE WHEN coalesce((h.spec->>'made_slot_created')::boolean,false) THEN 'cancelled' ELSE 'open' END,
           job_id=NULL, chosen_piece_id=NULL, choice=NULL, chosen_by=NULL, chosen_at=NULL, locked_at=NULL, updated_at=now(),
           history = history || jsonb_build_array(jsonb_build_object('at',now(),'by',coalesce(auth.uid()::text,'owner'),'what','make_cancelled','job_id',_job))
     WHERE id=sid;
  END IF;
  IF h.content_item_id IS NOT NULL THEN
    UPDATE public.content_items SET stage='idea', due_date=nullif(h.spec->>'prev_due_date','')::date
     WHERE id=h.content_item_id AND stage IN ('script','design');
  END IF;
  RETURN jsonb_build_object('ok',true,'job_id',_job);
END $fn$;
REVOKE ALL ON FUNCTION public.hq_cancel_made_piece(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.hq_cancel_made_piece(uuid) TO authenticated, service_role;

-- A long video is held while the hold is on, a job for it carries the hold, and the owner has not approved its finished-video card.
CREATE OR REPLACE FUNCTION public.hq_piece_held(_piece uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $fn$
  SELECT public.hq_long_video_hold_on()
    AND EXISTS (SELECT 1 FROM public.agent_handoffs h WHERE h.content_item_id=_piece AND h.status <> 'cancelled' AND coalesce(h.spec->>'hold_for_owner_review','') = 'true')
    AND NOT EXISTS (SELECT 1 FROM public.action_items a WHERE a.source='your_ok' AND a.approval_status='Approved'
          AND public.hq_try_jsonb(a.facts)->>'kind'='long_video' AND public.hq_try_jsonb(a.facts)->>'piece_id'=_piece::text)
$fn$;
REVOKE ALL ON FUNCTION public.hq_piece_held(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.hq_piece_held(uuid) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.hq_guard_held_long_video() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $fn$
BEGIN
  IF TG_TABLE_NAME = 'content_items' THEN
    IF NEW.stage IN ('scheduled','published') AND (TG_OP='INSERT' OR OLD.stage IS DISTINCT FROM NEW.stage) AND public.hq_piece_held(NEW.id) THEN
      RAISE EXCEPTION 'This long video waits for the owner''s look in Waiting on me before it is scheduled or published.';
    END IF;
  ELSE
    IF NEW.status IN ('accepted_schedule','scheduled','published') AND (TG_OP='INSERT' OR OLD.status IS DISTINCT FROM NEW.status)
       AND NEW.content_item_id IS NOT NULL AND public.hq_piece_held(NEW.content_item_id) THEN
      RAISE EXCEPTION 'This long video waits for the owner''s look in Waiting on me before it is scheduled or published.';
    END IF;
  END IF;
  RETURN NEW;
END $fn$;
DROP TRIGGER IF EXISTS hq_guard_held_long_video_trg ON public.content_items;
CREATE TRIGGER hq_guard_held_long_video_trg BEFORE INSERT OR UPDATE OF stage ON public.content_items
FOR EACH ROW EXECUTE FUNCTION public.hq_guard_held_long_video();
DROP TRIGGER IF EXISTS hq_guard_held_long_video_trg ON public.content_placements;
CREATE TRIGGER hq_guard_held_long_video_trg BEFORE INSERT OR UPDATE OF status ON public.content_placements
FOR EACH ROW EXECUTE FUNCTION public.hq_guard_held_long_video();

-- When the last open job for a held long video finishes, one approval card goes to Waiting on me.
CREATE OR REPLACE FUNCTION public.agent_handoffs_owner_hold() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $fn$
DECLARE c public.content_items%ROWTYPE; url text; card uuid; f jsonb; bname text;
BEGIN
  IF NEW.status = 'done' AND (TG_OP='INSERT' OR OLD.status IS DISTINCT FROM 'done') AND NEW.content_item_id IS NOT NULL
     AND public.hq_long_video_hold_on()
     AND EXISTS (SELECT 1 FROM public.agent_handoffs h WHERE h.content_item_id=NEW.content_item_id AND h.status <> 'cancelled' AND coalesce(h.spec->>'hold_for_owner_review','') = 'true')
     AND NOT EXISTS (SELECT 1 FROM public.agent_handoffs o WHERE o.content_item_id=NEW.content_item_id AND o.id <> NEW.id AND o.kind='task'
                       AND o.status IN ('new','claimed','active','needs_owner')) THEN
    BEGIN
      SELECT * INTO c FROM public.content_items WHERE id=NEW.content_item_id;
      IF NOT FOUND THEN RETURN NULL; END IF;
      IF EXISTS (SELECT 1 FROM public.action_items a WHERE a.source='your_ok' AND a.approval_status='Approved'
                  AND public.hq_try_jsonb(a.facts)->>'kind'='long_video' AND public.hq_try_jsonb(a.facts)->>'piece_id'=c.id::text) THEN RETURN NULL; END IF;
      url := coalesce(NEW.result_links->0->>'url', c.brief->'asset_urls'->>0);
      IF url IS NOT NULL AND url !~* '^https?://' THEN url := NULL; END IF;
      f := jsonb_build_object('kind','long_video','piece_id',c.id,'job_id',NEW.id,
        'links', CASE WHEN url IS NOT NULL THEN jsonb_build_object('Watch the finished video',url) ELSE '{}'::jsonb END);
      SELECT a.id INTO card FROM public.action_items a
       WHERE a.source='your_ok' AND a.approval_status <> 'Approved'
         AND public.hq_try_jsonb(a.facts)->>'kind'='long_video' AND public.hq_try_jsonb(a.facts)->>'piece_id'=c.id::text
       ORDER BY a.created_at DESC LIMIT 1;
      IF card IS NOT NULL THEN
        UPDATE public.action_items SET approval_status='Pending', status='Open', owner_kind='owner', facts=f::text, output_url=url, completed_at=NULL, snoozed_until=NULL WHERE id=card;
      ELSE
        SELECT name INTO bname FROM public.venues WHERE id=c.project_id;
        INSERT INTO public.action_items(bar_id,venue_id,title,detail,insight_summary,facts,output_url,source,status,approval_status,priority,owner_kind,is_manual,estimated_minutes)
        VALUES (c.project_id, c.project_id, left('Finished long video: ' || c.title, 300),
          'The makers finished this long video for ' || coalesce(bname,'this brand') || '. Watch it, then approve it to let it be scheduled, or ask for changes. It is not scheduled or published until you approve.'
            || CASE WHEN url IS NULL THEN E'\n' || 'No file link was saved with the finished job. Open the job on the Agent Desk to find the file.' ELSE '' END,
          'Your hold on agent-made long videos is on, so this one waits for your look.',
          f::text, url, 'your_ok','Open','Pending','P1-Critical','owner',true,10);
      END IF;
    EXCEPTION WHEN OTHERS THEN
      RAISE WARNING 'Long video hold card could not be written for piece %: %', NEW.content_item_id, SQLERRM;
    END;
  END IF;
  RETURN NULL;
END $fn$;
DROP TRIGGER IF EXISTS agent_handoffs_z_owner_hold ON public.agent_handoffs;
CREATE TRIGGER agent_handoffs_z_owner_hold AFTER INSERT OR UPDATE OF status ON public.agent_handoffs
FOR EACH ROW EXECUTE FUNCTION public.agent_handoffs_owner_hold();
REVOKE ALL ON FUNCTION public.hq_make_request_approved(), public.hq_guard_held_long_video(), public.agent_handoffs_owner_hold(), public.hq_make_day_free(uuid,date,text,uuid) FROM PUBLIC, anon, authenticated;

-- The calendar shows "Job sent" while the maker's job is still open, even though the piece is already dated and started.
CREATE OR REPLACE VIEW public.v_content_slots WITH (security_invoker = true) AS
SELECT s.*, v.name AS brand_name,
  ci.title AS chosen_title, ci.stage AS chosen_stage, ri.title AS recommended_title,
  h.status AS job_status, h.to_agent AS job_agent,
  CASE
    WHEN s.state='exception' THEN 'exception'
    WHEN s.state='expired' THEN 'expired'
    WHEN ci.stage='published' OR EXISTS (SELECT 1 FROM public.content_placements p WHERE p.content_item_id=s.chosen_piece_id AND p.status='published') THEN 'posted'
    WHEN s.state='job_sent' AND h.status IN ('new','claimed','active','needs_owner') THEN 'job_sent'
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