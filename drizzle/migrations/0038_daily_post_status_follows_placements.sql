-- Daily post status follows its destinations: posted, partly posted, or the saved waiting state.
CREATE OR REPLACE FUNCTION public.hq_daily_post_status(_item uuid, _raw text, _before text) RETURNS text
LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 WITH pl AS (SELECT count(*) n, count(*) FILTER (WHERE status='published' OR nullif(receipt->>'posted_no_link_at','') IS NOT NULL) done,
   bool_and(status='scheduled') FILTER (WHERE NOT (status='published' OR nullif(receipt->>'posted_no_link_at','') IS NOT NULL)) open_sched
   FROM public.content_placements WHERE content_item_id=_item AND status<>'withdrawn')
 SELECT CASE WHEN n=0 THEN _raw
  WHEN done=n THEN 'posted'
  WHEN done>0 THEN 'partly_posted'
  WHEN _raw IS NOT NULL AND _raw NOT IN ('posted','partly_posted') THEN _raw
  WHEN _before IS NOT NULL AND _before NOT IN ('posted','partly_posted') THEN _before
  WHEN open_sched THEN 'scheduled' ELSE 'ready' END FROM pl
$$;

CREATE OR REPLACE FUNCTION public.hq_daily_post_status_trg() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE raw text; before_posted text; next text;
BEGIN
 IF NEW.purpose_type IS DISTINCT FROM 'daily_post' OR TG_OP='INSERT' THEN RETURN NEW; END IF;
 raw:=NEW.brief->'daily_post'->>'post_status';
 before_posted:=NEW.brief->'daily_post'->>'status_before_posted';
 IF raw IS NOT NULL AND raw NOT IN ('posted','partly_posted') THEN before_posted:=raw; END IF;
 next:=public.hq_daily_post_status(NEW.id, raw, before_posted);
 IF next IS DISTINCT FROM raw OR (before_posted IS DISTINCT FROM NEW.brief->'daily_post'->>'status_before_posted') THEN
  NEW.brief:=coalesce(NEW.brief,'{}')||jsonb_build_object('daily_post',coalesce(NEW.brief->'daily_post','{}')||jsonb_build_object('post_status',next,'status_before_posted',before_posted));
 END IF;
 RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS content_items_daily_post_status_trg ON public.content_items;
CREATE TRIGGER content_items_daily_post_status_trg BEFORE UPDATE OF brief ON public.content_items
FOR EACH ROW EXECUTE FUNCTION public.hq_daily_post_status_trg();

CREATE OR REPLACE FUNCTION public.hq_placement_daily_post_status_trg() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE item uuid := CASE WHEN TG_OP='DELETE' THEN OLD.content_item_id ELSE NEW.content_item_id END; c record;
BEGIN
 SELECT id, brief INTO c FROM public.content_items WHERE id=item AND purpose_type='daily_post';
 IF c.id IS NOT NULL AND public.hq_daily_post_status(c.id, c.brief->'daily_post'->>'post_status', c.brief->'daily_post'->>'status_before_posted') IS DISTINCT FROM c.brief->'daily_post'->>'post_status' THEN
  UPDATE public.content_items SET brief=brief WHERE id=c.id;
 END IF;
 RETURN NULL;
END $$;
DROP TRIGGER IF EXISTS content_placements_daily_post_status_trg ON public.content_placements;
CREATE TRIGGER content_placements_daily_post_status_trg AFTER INSERT OR DELETE OR UPDATE OF status, receipt, live_url ON public.content_placements
FOR EACH ROW EXECUTE FUNCTION public.hq_placement_daily_post_status_trg();

CREATE OR REPLACE FUNCTION public.hq_upsert_daily_post(_p jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE brand uuid; day date; piece_key text; c public.content_items%ROWTYPE; p public.content_placements%ROWTYPE; item uuid; was_created boolean:=false; dp jsonb; br jsonb; entry jsonb; rec jsonb; k text; ch text; key_text text; next_status text; url text; results jsonb:='[]';
BEGIN
 IF coalesce(auth.role(),'') IN ('authenticated','anon') OR (current_user NOT IN ('postgres','supabase_admin') AND coalesce(auth.role(),'')<>'service_role') THEN RAISE EXCEPTION 'Database owner or service role required'; END IF;
 IF jsonb_typeof(_p) IS DISTINCT FROM 'object' THEN RAISE EXCEPTION 'Payload must be an object'; END IF;
 brand:=(_p->>'brand_id')::uuid;
 IF brand IS NULL OR NOT EXISTS(SELECT 1 FROM public.venues WHERE id=brand) THEN RAISE EXCEPTION 'brand_id is required and must name a brand'; END IF;
 IF coalesce(_p->>'post_date','') !~ '^\d{4}-\d{2}-\d{2}$' THEN RAISE EXCEPTION 'post_date must be YYYY-MM-DD'; END IF;
 day:=(_p->>'post_date')::date;
 IF nullif(btrim(_p->>'title'),'') IS NULL THEN RAISE EXCEPTION 'title is required'; END IF;
 piece_key:=coalesce(nullif(btrim(_p->>'piece'),''),'main');
 IF length(piece_key)>80 THEN RAISE EXCEPTION 'piece must be a short key'; END IF;
 IF _p ? 'format' AND _p->>'format' IS NOT NULL AND _p->>'format' NOT IN ('carousel','post','short') THEN RAISE EXCEPTION 'Unsupported daily post format'; END IF;
 IF _p ? 'made_by' AND _p->>'made_by' IS NOT NULL AND _p->>'made_by' NOT IN ('claude','muse','chatgpt') THEN RAISE EXCEPTION 'Invalid made_by'; END IF;
 IF _p ? 'purpose' AND _p->>'purpose' IS NOT NULL AND _p->>'purpose' NOT IN ('teach','entertain','story','community','proof','offer') THEN RAISE EXCEPTION 'Invalid purpose'; END IF;
 IF _p ? 'post_status' AND _p->>'post_status' IS NOT NULL AND _p->>'post_status' NOT IN ('ready','almost_ready','waiting_on_owner','scheduled','partly_posted','posted') THEN RAISE EXCEPTION 'Invalid post_status'; END IF;
 IF _p ? 'posted_by_person' AND jsonb_typeof(_p->'posted_by_person') NOT IN ('boolean','null') THEN RAISE EXCEPTION 'posted_by_person must be true or false'; END IF;
 FOREACH k IN ARRAY ARRAY['quality_fails','media','placements'] LOOP IF _p ? k AND _p->k<>'null' AND jsonb_typeof(_p->k)<>'array' THEN RAISE EXCEPTION '% must be an array',k; END IF; END LOOP;
 PERFORM pg_advisory_xact_lock(hashtextextended(brand::text||':'||day::text,0));
 SELECT * INTO c FROM public.content_items WHERE project_id=brand AND due_date=day AND purpose_type='daily_post' AND coalesce(nullif(brief->'daily_post'->>'piece',''),'main')=piece_key FOR UPDATE;
 item:=c.id; was_created:=item IS NULL;
 br:=coalesce(c.brief,'{}'); dp:=coalesce(br->'daily_post','{}')||jsonb_build_object('piece',piece_key);
 FOREACH k IN ARRAY ARRAY['made_by','purpose','post_status','waiting_reason','waiting_detail','almost_ready_detail','scored_by','drive_folder_url','post_this_doc_url','handoff_id','media'] LOOP IF _p ? k THEN dp:=dp||jsonb_build_object(k,_p->k); END IF; END LOOP;
 IF _p ? 'post_status' THEN dp:=dp||jsonb_build_object('waiting_reason',_p->'waiting_reason','waiting_detail',_p->'waiting_detail','almost_ready_detail',_p->'almost_ready_detail'); END IF;
 IF _p ? 'scored_by' THEN dp:=dp||jsonb_build_object('scored_at',CASE WHEN _p->>'scored_by' IS NULL THEN NULL ELSE to_jsonb(now()) END); END IF;
 br:=br||jsonb_build_object('daily_post',dp);
 IF was_created THEN
  INSERT INTO public.content_items(project_id,due_date,title,purpose_type,stage,format,brief,quality_score,quality_notes,quality_fails) VALUES(brand,day,btrim(_p->>'title'),'daily_post','ready',_p->>'format',br,(_p->>'quality_score')::numeric,_p->>'quality_notes',CASE WHEN jsonb_typeof(_p->'quality_fails')='array' THEN ARRAY(SELECT jsonb_array_elements_text(_p->'quality_fails')) ELSE '{}'::text[] END) RETURNING id INTO item;
 ELSE
  UPDATE public.content_items SET title=btrim(_p->>'title'),brief=br,format=CASE WHEN _p ? 'format' THEN _p->>'format' ELSE format END,quality_score=CASE WHEN _p ? 'quality_score' THEN (_p->>'quality_score')::numeric ELSE quality_score END,quality_notes=CASE WHEN _p ? 'quality_notes' THEN _p->>'quality_notes' ELSE quality_notes END,quality_fails=CASE WHEN _p ? 'quality_fails' THEN CASE WHEN jsonb_typeof(_p->'quality_fails')='array' THEN ARRAY(SELECT jsonb_array_elements_text(_p->'quality_fails')) ELSE '{}'::text[] END ELSE quality_fails END WHERE id=item;
 END IF;
 FOR entry IN SELECT value FROM jsonb_array_elements(CASE WHEN jsonb_typeof(_p->'placements')='array' THEN _p->'placements' ELSE '[]' END) LOOP
  ch:=entry->>'channel';
  IF ch IS NULL OR ch NOT IN ('instagram','facebook','pinterest','tiktok','youtube','blog','email','x','linkedin','google','other','threads') THEN RAISE EXCEPTION 'Invalid placement channel'; END IF;
  SELECT * INTO p FROM public.content_placements WHERE content_item_id=item AND channel=ch ORDER BY created_at LIMIT 1 FOR UPDATE;
  IF p.status='published' THEN results:=results||jsonb_build_array(jsonb_build_object('channel',ch,'id',p.id,'status',p.status)); CONTINUE; END IF;
  next_status:=CASE WHEN entry ? 'status' THEN entry->>'status' ELSE coalesce(p.status,'planned') END;
  IF next_status IS NULL OR next_status NOT IN ('planned','scheduled','published') THEN RAISE EXCEPTION 'Invalid placement status'; END IF;
  url:=CASE WHEN entry ? 'live_url' THEN nullif(btrim(entry->>'live_url'),'') ELSE p.live_url END;
  IF url IS NOT NULL AND url !~* '^https?://[^/[:space:]]+' THEN RAISE EXCEPTION 'live_url must be a full http or https URL'; END IF;
  IF next_status='published' AND url IS NULL THEN RAISE EXCEPTION 'Published needs live_url'; END IF;
  rec:=coalesce(p.receipt,'{}');
  FOREACH k IN ARRAY ARRAY['caption','hashtags','first_comment','notes'] LOOP IF entry ? k THEN rec:=rec||jsonb_build_object(k,entry->k); END IF; END LOOP;
  IF url IS NOT NULL AND (next_status='published' OR nullif(rec->>'posted_no_link_at','') IS NOT NULL) THEN next_status:='published'; rec:=rec||jsonb_build_object('verified_by','agent'); END IF;
  key_text:='daily:'||brand||':'||day||':'||CASE WHEN piece_key='main' THEN '' ELSE piece_key||':' END||ch;
  IF p.id IS NULL THEN
   INSERT INTO public.content_placements(content_item_id,project_id,channel,account_label,status,scheduled_for,live_url,verified_at,receipt,idempotency_key) VALUES(item,brand,ch,entry->>'account_label',next_status,(entry->>'scheduled_for')::timestamptz,url,CASE WHEN next_status='published' THEN now() END,rec,key_text) RETURNING * INTO p;
  ELSE
   UPDATE public.content_placements SET account_label=CASE WHEN entry ? 'account_label' THEN entry->>'account_label' ELSE account_label END,status=next_status,scheduled_for=CASE WHEN entry ? 'scheduled_for' THEN (entry->>'scheduled_for')::timestamptz ELSE scheduled_for END,live_url=url,verified_at=CASE WHEN next_status='published' THEN now() ELSE verified_at END,receipt=rec WHERE id=p.id RETURNING * INTO p;
  END IF;
  results:=results||jsonb_build_array(jsonb_build_object('channel',ch,'id',p.id,'status',p.status));
 END LOOP;
 -- A person's word (Drive folder renamed DONE) covers every open destination, the way Mark posted does.
 -- Explicit: posted_by_person=true. Today's payloads: post_status posted with no live link anywhere means the same.
 IF _p->'posted_by_person'='true'::jsonb OR (_p->>'post_status'='posted' AND coalesce(_p->'posted_by_person','null'::jsonb)<>'false'::jsonb
    AND NOT EXISTS(SELECT 1 FROM public.content_placements WHERE content_item_id=item AND status='published')
    AND NOT EXISTS(SELECT 1 FROM jsonb_array_elements(CASE WHEN jsonb_typeof(_p->'placements')='array' THEN _p->'placements' ELSE '[]' END) e WHERE nullif(btrim(e->>'live_url'),'') IS NOT NULL)) THEN
  UPDATE public.content_placements SET receipt=coalesce(receipt,'{}')||jsonb_build_object('posted_no_link_at',now(),'posted_no_link_by',NULL,'posted_no_link_note','Drive folder marked DONE by a person','posted_no_link_source','drive_done')
   WHERE content_item_id=item AND status NOT IN ('published','withdrawn') AND nullif(receipt->>'posted_no_link_at','') IS NULL;
  UPDATE public.content_items SET published_at=coalesce(published_at,now()) WHERE id=item;
 END IF;
 -- Status is set from the placements by the daily_post status trigger; "posted" with open destinations saves as partly posted.
 UPDATE public.content_items SET brief=brief WHERE id=item;
 PERFORM public.hq_daily_post_sync(item);
 RETURN jsonb_build_object('content_item_id',item,'created',was_created,'placements',results);
END $function$;

-- One-time catch-up: every saved daily post re-reads its status from its placements.
UPDATE public.content_items SET brief=brief WHERE purpose_type='daily_post';

REVOKE ALL ON FUNCTION public.hq_daily_post_status(uuid,text,text) FROM PUBLIC, anon, authenticated;