-- Plan the week: per-brand slot settings, dated slots, idea prompts, planning/lock functions.
ALTER TABLE public.content_items ADD COLUMN IF NOT EXISTS generation_prompt jsonb;
COMMENT ON COLUMN public.content_items.generation_prompt IS 'Ready-to-run prompt for this idea {prompt, author, platform, maker, posting, saved_at}; kept outside brief so brief replacement cannot erase it.';

CREATE TABLE IF NOT EXISTS public.content_slot_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL,
  kind text NOT NULL CHECK (kind IN ('text','image','carousel','video','blog')),
  per_week integer NOT NULL DEFAULT 0 CHECK (per_week BETWEEN 0 AND 21),
  days integer[] NOT NULL DEFAULT '{1,2,3,4,5,6,7}',
  maker text NOT NULL DEFAULT 'date_rotation',
  backup_agent text,
  source text,
  updated_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (project_id, kind)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.content_slot_settings TO authenticated;
GRANT ALL ON public.content_slot_settings TO service_role;
ALTER TABLE public.content_slot_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "slot settings readable by brand team" ON public.content_slot_settings FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(),'admin') OR public.user_can_access_project(project_id));
CREATE POLICY "slot settings editable by admin" ON public.content_slot_settings FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

CREATE TABLE IF NOT EXISTS public.content_slots (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL,
  post_date date NOT NULL,
  kind text NOT NULL CHECK (kind IN ('text','image','carousel','video','blog')),
  slot_no integer NOT NULL DEFAULT 1,
  lock_at timestamptz NOT NULL,
  state text NOT NULL DEFAULT 'open' CHECK (state IN ('open','job_sent','exception','cancelled')),
  options jsonb NOT NULL DEFAULT '[]',
  recommended_piece_id uuid,
  chosen_piece_id uuid,
  choice text CHECK (choice IN ('recommended','alternative','own','auto','bank')),
  chosen_by text,
  chosen_at timestamptz,
  planned_by text,
  planned_at timestamptz,
  maker text,
  backup_agent text,
  job_id uuid,
  locked_at timestamptz,
  exception text,
  drive_brief_status text CHECK (drive_brief_status IN ('waiting','written','failed')),
  drive_brief jsonb,
  history jsonb NOT NULL DEFAULT '[]',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (project_id, post_date, kind, slot_no)
);
CREATE INDEX IF NOT EXISTS content_slots_lock_idx ON public.content_slots (lock_at) WHERE state='open';
GRANT SELECT ON public.content_slots TO authenticated;
GRANT ALL ON public.content_slots TO service_role;
ALTER TABLE public.content_slots ENABLE ROW LEVEL SECURITY;
CREATE POLICY "slots readable by brand team" ON public.content_slots FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(),'admin') OR public.user_can_access_project(project_id));

-- One slot, one job: blocks accidental duplicate jobs only.
CREATE UNIQUE INDEX IF NOT EXISTS agent_handoffs_one_job_per_slot ON public.agent_handoffs ((spec->>'slot_id')) WHERE spec ? 'slot_id';

CREATE OR REPLACE FUNCTION public.hq_slot_lock_at(_kind text, _post_date date) RETURNS timestamptz
LANGUAGE sql IMMUTABLE AS $$
  SELECT (((_post_date - CASE WHEN _kind IN ('video','carousel') THEN 2 ELSE 1 END)::timestamp + time '10:00') AT TIME ZONE 'America/Los_Angeles')
$$;

CREATE OR REPLACE FUNCTION public.hq_slot_agent(_maker text, _date date) RETURNS text
LANGUAGE sql IMMUTABLE AS $$
  SELECT CASE lower(coalesce(_maker,''))
    WHEN 'date_rotation' THEN CASE WHEN ((_date - date '2026-12-06') % 2) = 0 THEN 'claude' ELSE 'chatgpt' END
    WHEN 'picture_week' THEN CASE WHEN extract(isodow FROM _date) IN (3,7) THEN 'claude' ELSE 'chatgpt' END
    WHEN '' THEN NULL
    ELSE lower(_maker) END
$$;

CREATE OR REPLACE FUNCTION public.hq_slot_backup(_maker text, _backup text, _date date) RETURNS text
LANGUAGE sql IMMUTABLE AS $$
  SELECT CASE
    WHEN public.hq_slot_agent(_maker,_date) = 'grok' THEN 'muse'
    WHEN lower(coalesce(_backup,'')) = 'other' THEN CASE public.hq_slot_agent(_maker,_date) WHEN 'claude' THEN 'chatgpt' WHEN 'chatgpt' THEN 'claude' END
    WHEN lower(coalesce(_backup,'')) IN ('claude','chatgpt','muse') THEN lower(_backup)
    ELSE NULL END
$$;

CREATE OR REPLACE FUNCTION public.hq_slot_can_edit(_project uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
  SELECT coalesce(auth.role(),'') = 'service_role' OR public.has_role(auth.uid(),'admin') OR public.user_can_access_project(_project)
$$;

CREATE OR REPLACE FUNCTION public.hq_slot_is_planner() RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
  SELECT coalesce(auth.role(),'') = 'service_role' OR coalesce(current_user::text,'') IN ('postgres','supabase_admin') OR public.has_role(auth.uid(),'admin')
$$;

-- Creates missing slots for the next _days days from each brand's settings. Never touches existing slots.
CREATE OR REPLACE FUNCTION public.hq_ensure_slots(_days integer DEFAULT 9) RETURNS integer
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE s record; d date; n integer; made integer := 0; today date := (now() AT TIME ZONE 'America/Los_Angeles')::date;
BEGIN
  FOR s IN SELECT * FROM public.content_slot_settings WHERE per_week > 0 AND cardinality(days) > 0 LOOP
    FOR d IN SELECT generate_series(today + 1, today + greatest(1,least(_days,21)), interval '1 day')::date LOOP
      CONTINUE WHEN NOT (extract(isodow FROM d)::int = ANY (s.days));
      FOR n IN 1 .. greatest(1, ceil(s.per_week::numeric / cardinality(s.days))::int) LOOP
        CONTINUE WHEN public.hq_slot_lock_at(s.kind, d) <= now();
        INSERT INTO public.content_slots(project_id, post_date, kind, slot_no, lock_at, maker, backup_agent)
        VALUES (s.project_id, d, s.kind, n, public.hq_slot_lock_at(s.kind, d), public.hq_slot_agent(s.maker, d), public.hq_slot_backup(s.maker, s.backup_agent, d))
        ON CONFLICT DO NOTHING;
        IF FOUND THEN made := made + 1; END IF;
      END LOOP;
    END LOOP;
  END LOOP;
  RETURN made;
END $$;

CREATE OR REPLACE FUNCTION public.hq_slot_resolve_brand(_b text) RETURNS uuid
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE r uuid;
BEGIN
  IF _b IS NULL OR btrim(_b) = '' THEN RETURN NULL; END IF;
  IF _b ~* '^[0-9a-f-]{36}$' THEN SELECT id INTO r FROM public.venues WHERE id = _b::uuid; RETURN r; END IF;
  SELECT id INTO r FROM public.venues WHERE lower(name) = lower(btrim(_b)) LIMIT 1;
  RETURN r;
END $$;

CREATE OR REPLACE FUNCTION public.hq_slot_format(_kind text) RETURNS text LANGUAGE sql IMMUTABLE AS $$
  SELECT CASE _kind WHEN 'carousel' THEN 'carousel' WHEN 'video' THEN 'reel' WHEN 'blog' THEN 'article' ELSE 'post' END
$$;

-- Saves a prompt on one idea; fills only when empty unless overwrite is true.
CREATE OR REPLACE FUNCTION public.hq_slot_put_prompt(_piece uuid, _o jsonb, _agent text, _overwrite boolean) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE p text := nullif(btrim(coalesce(_o->>'prompt','')),'');
BEGIN
  IF _piece IS NULL OR p IS NULL THEN RETURN false; END IF;
  UPDATE public.content_items SET generation_prompt = jsonb_strip_nulls(jsonb_build_object(
      'prompt', p, 'author', coalesce(nullif(_o->>'author',''), _agent), 'platform', _o->>'platform', 'maker', _o->>'maker',
      'posting', _o->'posting', 'references', _o->'references', 'saved_at', now()))
   WHERE id = _piece AND stage NOT IN ('published') AND (generation_prompt IS NULL OR _overwrite);
  RETURN FOUND;
END $$;

-- Planning run (Claude, ChatGPT or Muse). Writes options for open, unpicked, unlocked slots.
CREATE OR REPLACE FUNCTION public.hq_plan_slots(_p jsonb) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE agent text := lower(coalesce(nullif(_p->>'agent',''),'planner')); it jsonb; o jsonb; brand uuid; sl public.content_slots%ROWTYPE;
  opts jsonb; pid uuid; rec integer; saved integer := 0; ideas integer := 0; prompts integer := 0; skipped jsonb := '[]'; i integer; d date; k text;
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

-- Prompt-only: put ready prompts on bank ideas that are not in any slot.
CREATE OR REPLACE FUNCTION public.hq_save_idea_prompts(_p jsonb) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE agent text := lower(coalesce(nullif(_p->>'agent',''),'planner')); o jsonb; n integer := 0; skipped jsonb := '[]'; pid uuid;
BEGIN
  IF NOT public.hq_slot_is_planner() THEN RAISE EXCEPTION 'Only HQ agents or an admin can save prompts'; END IF;
  FOR o IN SELECT * FROM jsonb_array_elements(coalesce(_p->'ideas','[]')) LOOP
    BEGIN
      pid := CASE WHEN coalesce(o->>'piece_id','') ~* '^[0-9a-f-]{36}$' THEN (o->>'piece_id')::uuid END;
      IF public.hq_slot_put_prompt(pid, o, agent, coalesce((o->>'overwrite')::boolean,false)) THEN n := n + 1;
      ELSE skipped := skipped || jsonb_build_object('piece_id',o->>'piece_id','reason','missing piece or prompt, already published, or a prompt is already saved (send overwrite true to replace)'); END IF;
    EXCEPTION WHEN OTHERS THEN skipped := skipped || jsonb_build_object('piece_id',o->>'piece_id','reason',SQLERRM);
    END;
  END LOOP;
  RETURN jsonb_build_object('prompts_saved',n,'skipped',skipped);
END $$;

-- Owner (or brand helper) picks an option or writes their own idea for an open slot.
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
  UPDATE public.content_slots SET chosen_piece_id=pid, choice=ch, chosen_by='owner', chosen_at=now(), updated_at=now(),
    history = history || jsonb_build_array(jsonb_build_object('at',now(),'by',coalesce(auth.uid()::text,'owner'),'what',ch,'piece_id',pid))
  WHERE id=_slot;
  RETURN jsonb_build_object('slot_id',_slot,'piece_id',pid,'choice',ch);
END $$;

CREATE OR REPLACE FUNCTION public.hq_keep_recommended(_project uuid, _through date) RETURNS integer
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE n integer;
BEGIN
  IF NOT public.hq_slot_can_edit(_project) THEN RAISE EXCEPTION 'Brand not found'; END IF;
  UPDATE public.content_slots SET chosen_piece_id=recommended_piece_id, choice='recommended', chosen_by='owner', chosen_at=now(), updated_at=now(),
    history = history || jsonb_build_array(jsonb_build_object('at',now(),'by',coalesce(auth.uid()::text,'owner'),'what','recommended','piece_id',recommended_piece_id))
  WHERE project_id=_project AND post_date <= _through AND state='open' AND lock_at > now() AND recommended_piece_id IS NOT NULL AND chosen_by IS DISTINCT FROM 'owner';
  GET DIAGNOSTICS n = ROW_COUNT; RETURN n;
END $$;

-- Move: swaps the plans of two open slots of the same kind.
CREATE OR REPLACE FUNCTION public.hq_move_slot(_slot uuid, _to_date date) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE a public.content_slots%ROWTYPE; b public.content_slots%ROWTYPE;
BEGIN
  SELECT * INTO a FROM public.content_slots WHERE id=_slot FOR UPDATE;
  IF NOT FOUND OR NOT public.hq_slot_can_edit(a.project_id) THEN RAISE EXCEPTION 'Slot not found'; END IF;
  SELECT * INTO b FROM public.content_slots WHERE project_id=a.project_id AND kind=a.kind AND post_date=_to_date ORDER BY slot_no LIMIT 1 FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'That day has no % slot for this brand', a.kind; END IF;
  IF a.state<>'open' OR b.state<>'open' OR a.lock_at<=now() OR b.lock_at<=now() THEN RAISE EXCEPTION 'Only unlocked days can be moved'; END IF;
  UPDATE public.content_slots SET options=b.options, recommended_piece_id=b.recommended_piece_id, chosen_piece_id=b.chosen_piece_id, choice=b.choice, chosen_by=b.chosen_by, chosen_at=b.chosen_at,
    updated_at=now(), history=history||jsonb_build_array(jsonb_build_object('at',now(),'by',coalesce(auth.uid()::text,'owner'),'what','moved','from',b.post_date)) WHERE id=a.id;
  UPDATE public.content_slots SET options=a.options, recommended_piece_id=a.recommended_piece_id, chosen_piece_id=a.chosen_piece_id, choice=a.choice, chosen_by=a.chosen_by, chosen_at=a.chosen_at,
    updated_at=now(), history=history||jsonb_build_array(jsonb_build_object('at',now(),'by',coalesce(auth.uid()::text,'owner'),'what','moved','from',a.post_date)) WHERE id=b.id;
  RETURN b.id;
END $$;

-- Lock: at 10 AM Pacific (one or two days before), choose and write exactly one job per slot.
CREATE OR REPLACE FUNCTION public.hq_lock_due_slots() RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE sl public.content_slots%ROWTYPE; pid uuid; ch text; c public.content_items%ROWTYPE; bname text; jid uuid; agent text; grok boolean;
  locked integer := 0; jobs integer := 0; exc integer := 0; title text; instr text;
BEGIN
  IF NOT public.hq_slot_is_planner() THEN RAISE EXCEPTION 'Not allowed'; END IF;
  FOR sl IN SELECT * FROM public.content_slots WHERE state='open' AND lock_at <= now() ORDER BY lock_at FOR UPDATE SKIP LOCKED LOOP
    BEGIN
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
        title := coalesce(bname,'Brand') || ' · ' || sl.kind || ' for ' || to_char(sl.post_date,'Dy Mon DD') || ': ' || coalesce(c.title,'best ready idea from the bank');
        instr := CASE WHEN pid IS NULL THEN 'No idea was planned for this slot. Take the best ready idea from this brand''s idea bank (highest idea score, preferring one with a saved generation_prompt), set content_item_id on this job to that idea, and make it.'
          ELSE 'Make this idea for this slot using the saved prompt. Follow the current brand kit, Who makes what (key:agent_roster) and the posting standards. Post through the existing flow.' END;
        IF grok THEN instr := instr || ' Grok makes this video: pass the prompt to Grok through its Drive brief (Grok Video Prompts). HQ''s Drive copy is waiting until Drive write access is granted.'; END IF;
        INSERT INTO public.agent_handoffs(from_agent,to_agent,kind,title,venue_id,brand_ids,content_item_id,fallback_agent,due_at,spec)
        VALUES ('owner', CASE WHEN grok THEN 'muse' ELSE agent END, 'task', left(title,300), sl.project_id, ARRAY[sl.project_id], pid,
          CASE WHEN sl.backup_agent IN ('claude','chatgpt','muse') AND sl.backup_agent <> (CASE WHEN grok THEN 'muse' ELSE agent END) THEN sl.backup_agent END,
          (((sl.post_date - 1)::timestamp + time '18:00') AT TIME ZONE 'America/Los_Angeles'),
          jsonb_strip_nulls(jsonb_build_object('source','content_slot','slot_id',sl.id::text,'plan_kind',sl.kind,'post_date',sl.post_date,'maker',agent,
            'chosen',ch,'instructions',instr,'idea',CASE WHEN pid IS NOT NULL THEN jsonb_build_object('id',c.id,'title',c.title,'hook',c.hook,'format',c.format,'purpose_type',c.purpose_type,'idea_score',c.idea_score) END,
            'prompt',c.generation_prompt->>'prompt','posting',c.generation_prompt->'posting','references',c.generation_prompt->'references','pick_from_bank',(pid IS NULL))))
        RETURNING id INTO jid;
        jobs := jobs + 1;
      END IF;
      UPDATE public.content_slots SET state='job_sent', job_id=jid, chosen_piece_id=pid, choice=ch,
        chosen_by=coalesce(chosen_by, CASE WHEN pid IS NOT NULL THEN 'auto' END), chosen_at=coalesce(chosen_at, now()), locked_at=now(), updated_at=now(),
        drive_brief_status = CASE WHEN grok THEN 'waiting' END,
        drive_brief = CASE WHEN grok THEN jsonb_build_object('folder','Grok Video Prompts','file_name',coalesce(bname,'brand')||' '||sl.post_date||' video.txt','prompt',c.generation_prompt->>'prompt','idea',c.title) END,
        history = history || jsonb_build_array(jsonb_build_object('at',now(),'by','hq','what','locked','choice',ch,'job_id',jid,'note',instr))
      WHERE id=sl.id;
      locked := locked + 1;
    EXCEPTION WHEN unique_violation THEN
      UPDATE public.content_slots SET state='job_sent', job_id=(SELECT id FROM public.agent_handoffs WHERE spec->>'slot_id'=sl.id::text), locked_at=now(), updated_at=now() WHERE id=sl.id;
    END;
  END LOOP;
  RETURN jsonb_build_object('locked',locked,'jobs',jobs,'exceptions',exc);
END $$;

-- Backup agent on failure (once), and record which bank idea a maker used.
CREATE OR REPLACE FUNCTION public.agent_handoffs_d_slot_backup() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
  IF NOT (NEW.spec ? 'slot_id') THEN RETURN NEW; END IF;
  IF NEW.status = 'failed' AND OLD.status IS DISTINCT FROM 'failed' AND NEW.fallback_agent IS NOT NULL
     AND NEW.fallback_agent <> NEW.to_agent AND coalesce((NEW.spec->>'backup_used')::boolean,false) = false THEN
    NEW.spec := NEW.spec || jsonb_build_object('backup_used',true,'failed_agent',NEW.to_agent,'failed_at',now());
    NEW.notes := concat_ws(E'\n', NEW.notes, 'HQ: ' || NEW.to_agent || ' failed this slot job; handed to backup ' || NEW.fallback_agent || '.');
    NEW.to_agent := NEW.fallback_agent; NEW.status := 'new'; NEW.claimed_at := NULL; NEW.completed_at := NULL;
  END IF;
  IF NEW.content_item_id IS NOT NULL AND OLD.content_item_id IS NULL THEN
    UPDATE public.content_slots SET chosen_piece_id=NEW.content_item_id, updated_at=now(),
      history = history || jsonb_build_array(jsonb_build_object('at',now(),'by',NEW.to_agent,'what','bank idea used','piece_id',NEW.content_item_id))
    WHERE id=(NEW.spec->>'slot_id')::uuid AND chosen_piece_id IS NULL;
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS agent_handoffs_d_slot_backup ON public.agent_handoffs;
CREATE TRIGGER agent_handoffs_d_slot_backup BEFORE UPDATE ON public.agent_handoffs FOR EACH ROW EXECUTE FUNCTION public.agent_handoffs_d_slot_backup();

-- Read view with plain status words.
CREATE OR REPLACE VIEW public.v_content_slots WITH (security_invoker = true) AS
SELECT s.*, v.name AS brand_name,
  ci.title AS chosen_title, ci.stage AS chosen_stage, ri.title AS recommended_title,
  h.status AS job_status, h.to_agent AS job_agent,
  CASE
    WHEN s.state='exception' THEN 'exception'
    WHEN ci.stage='published' OR EXISTS (SELECT 1 FROM public.content_placements p WHERE p.content_item_id=s.chosen_piece_id AND p.status='published') THEN 'posted'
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

REVOKE EXECUTE ON FUNCTION public.hq_plan_slots(jsonb), public.hq_save_idea_prompts(jsonb), public.hq_lock_due_slots(), public.hq_ensure_slots(integer),
  public.hq_choose_slot(uuid,uuid,text), public.hq_keep_recommended(uuid,date), public.hq_move_slot(uuid,date) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.hq_plan_slots(jsonb), public.hq_save_idea_prompts(jsonb), public.hq_lock_due_slots(), public.hq_ensure_slots(integer),
  public.hq_choose_slot(uuid,uuid,text), public.hq_keep_recommended(uuid,date), public.hq_move_slot(uuid,date) TO authenticated, service_role;

-- Starting settings: six month-plan brands get video/picture/text daily; Big Paws adds Tue/Fri blog; every other brand gets the daily audience-growth post.
INSERT INTO public.content_slot_settings(project_id,kind,per_week,days,maker,backup_agent,source)
SELECT bk.project_id, k.kind, 7, '{1,2,3,4,5,6,7}', k.maker, k.backup, 'month_plan Dec 2026 + agent_roster'
FROM public.brand_kits bk
CROSS JOIN (VALUES ('video','muse',NULL),('image','picture_week','other'),('text','date_rotation','other')) k(kind,maker,backup)
WHERE NOT coalesce(bk.archived,false) AND bk.project_id IN ('3561a251-f669-4d5e-a34b-6c8479e034fa','30c26808-a5b0-4da5-ba8c-51ec54ab4acd','c3da3733-93e3-42d5-b30b-47309232e2b2','fa710cf6-09fc-45ad-97da-fa50dceec37d','ecaee7d4-e6c6-4e45-b6e8-0c03c765260f','44fbf77c-cd9c-4f19-b704-09ca773c5107')
ON CONFLICT DO NOTHING;
INSERT INTO public.content_slot_settings(project_id,kind,per_week,days,maker,backup_agent,source)
VALUES ('3561a251-f669-4d5e-a34b-6c8479e034fa','blog',2,'{2,5}','claude',NULL,'Big Paws blog run (Tue/Fri)') ON CONFLICT DO NOTHING;
INSERT INTO public.content_slot_settings(project_id,kind,per_week,days,maker,backup_agent,source)
SELECT bk.project_id,'text',7,'{1,2,3,4,5,6,7}','date_rotation','other','daily_text_post v1.4'
FROM public.brand_kits bk WHERE NOT coalesce(bk.archived,false) ON CONFLICT DO NOTHING;
