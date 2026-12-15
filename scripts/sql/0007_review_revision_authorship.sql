-- Forward-only. Track authorship on the original social production job.
-- Releasing an unchanged pre-installation job continues to use its existing review.
CREATE OR REPLACE FUNCTION public.hq_track_release_revision() RETURNS trigger
LANGUAGE plpgsql SET search_path TO public AS $function$
DECLARE
  was_tracked boolean := false;
  changed boolean := false;
  previous_id text;
  revision jsonb := new.result->'release_revision';
BEGIN
  IF new.kind IS DISTINCT FROM 'task' OR new.spec->>'type' IS DISTINCT FROM 'social_post' THEN
    RETURN new;
  END IF;
  IF TG_OP = 'UPDATE' THEN
    was_tracked := old.result->>'release_revision_required' IS NOT DISTINCT FROM 'true';
    previous_id := coalesce(old.result#>>'{release_revision,id}', old.result->>'release_previous_revision_id');
    changed := public.hq_handoff_piece_changed(old,new)
      OR EXISTS (SELECT 1 FROM unnest(ARRAY['video_link','posting_caption','platform_pack','release_media','delivery_copy']) k
                 WHERE old.result->k IS DISTINCT FROM new.result->k);
    IF NOT was_tracked AND NOT changed AND revision IS NULL THEN RETURN new; END IF;
    -- Preserve a manifest on routine review or booking writes that replace result.
    IF NOT changed AND revision IS NULL THEN revision := old.result->'release_revision'; END IF;
    -- Reusing an ID for different published material invalidates its clearance.
    IF previous_id = revision->>'id' AND
       (changed OR old.result->'release_revision' IS DISTINCT FROM revision) THEN revision := NULL; END IF;
  END IF;
  new.result := (coalesce(new.result,'{}') - 'release_revision' - 'release_previous_revision_id') ||
                jsonb_build_object('release_revision_required',true);
  IF previous_id IS NOT NULL THEN
    new.result := new.result || jsonb_build_object('release_previous_revision_id',previous_id);
  END IF;
  IF jsonb_typeof(revision) = 'object' THEN
    new.result := new.result || jsonb_build_object('release_revision', revision);
  END IF;
  IF jsonb_typeof(revision)='object' THEN
    new.result:=new.result || jsonb_build_object('release_revision_recorded_at',
       CASE WHEN TG_OP='UPDATE' AND old.result->'release_revision' IS NOT DISTINCT FROM revision
            THEN old.result->>'release_revision_recorded_at' ELSE statement_timestamp()::text END);
  ELSE
    new.result:=new.result - 'release_revision_recorded_at';
  END IF;
  RETURN new;
END
$function$;
DROP TRIGGER IF EXISTS agent_handoffs_b_track_release_revision ON public.agent_handoffs;
CREATE TRIGGER agent_handoffs_b_track_release_revision BEFORE INSERT OR UPDATE ON public.agent_handoffs
  FOR EACH ROW EXECUTE FUNCTION public.hq_track_release_revision();

-- A changed item whose current caption or media was replaced needs matching
-- provenance even if its original job hasn't been touched yet. Existing item
-- checks continue to detect changed daily media and packs.
CREATE OR REPLACE FUNCTION public.hq_flag_release_item_edit() RETURNS trigger
LANGUAGE plpgsql SET search_path TO public AS $function$
DECLARE
  changed boolean;
BEGIN
  IF coalesce(old.brief,'{}')='{}'::jsonb THEN RETURN new; END IF;
  changed := (new.brief#>>'{daily_post,release_changed_at}' IS DISTINCT FROM old.brief#>>'{daily_post,release_changed_at}'
              AND new.brief#>>'{daily_post,release_changed_at}' IS NOT NULL)
    OR EXISTS (SELECT 1 FROM unnest(ARRAY['caption','captions','posting_caption','headline','asset_sha256','drive_file_id',
        'asset_urls','media','pack_sha256','pack_modified_at','post_this_url','platform_pack']) k
       WHERE (old.brief->k IS DISTINCT FROM new.brief->k)
          OR (old.brief#>ARRAY['daily_post',k] IS DISTINCT FROM new.brief#>ARRAY['daily_post',k]));
  IF changed THEN
    new.brief := coalesce(new.brief,'{}') || jsonb_build_object('release_revision_refresh_at',statement_timestamp());
  ELSIF old.brief ? 'release_revision_refresh_at' THEN
    new.brief := coalesce(new.brief,'{}') || jsonb_build_object('release_revision_refresh_at',old.brief->'release_revision_refresh_at');
  END IF;
  RETURN new;
END
$function$;
DROP TRIGGER IF EXISTS content_items_revision_authorship ON public.content_items;
CREATE TRIGGER content_items_revision_authorship BEFORE UPDATE OF brief ON public.content_items
FOR EACH ROW WHEN (old.brief IS DISTINCT FROM new.brief) EXECUTE FUNCTION public.hq_flag_release_item_edit();

CREATE OR REPLACE FUNCTION public.hq_export_review_decision(p_item uuid, p_maker text, p_job jsonb DEFAULT NULL::jsonb, p_review jsonb DEFAULT NULL::jsonb, p_platforms text[] DEFAULT '{}'::text[], p_exclude uuid DEFAULT NULL::uuid)
 RETURNS boolean
 LANGUAGE plpgsql
 STABLE
 SET search_path TO 'public'
AS $function$
declare
 ci public.content_items%rowtype;
 origin public.agent_handoffs%rowtype;
 dp jsonb; media jsonb; src jsonb; rel jsonb; rv jsonb;
 sha text; file_key text; pack_key text; posted_sha text; posted_file text;
 rv_sha text; rv_key text; rv_pack text; by_agent text;
 row_maker text; candidate record; score_pass boolean; is_bound boolean;
 seen_version boolean := false; seen_current boolean := false;
 best_at timestamptz; event_at timestamptz; best boolean;
 changed_at timestamptz; pack_changed boolean; pack_sha text; current_pack_time timestamptz; rv_pack_sha text; legacy_pass_at timestamptz;
 brand_id text; lookup_sha text; lookup_file text;
 target_id text; production_id text; single_media boolean;
 revision jsonb; tracked boolean; current_id text; contributors text[]; declared_names text[];
 identified jsonb; match_count integer; exact_revision boolean; booking jsonb; containers jsonb; invalid_authorship boolean;
begin
 select * into ci from public.content_items where id=p_item;
 dp:=ci.brief->'daily_post';
 if pg_input_is_valid(dp->>'release_changed_at','timestamp with time zone') then changed_at:=(dp->>'release_changed_at')::timestamptz; end if;
 pack_changed:=coalesce(dp->>'release_pack_changed'='true',false);
 pack_sha:=lower(dp->>'pack_sha256');
 if pg_input_is_valid(dp->>'pack_modified_at','timestamp with time zone') then current_pack_time:=(dp->>'pack_modified_at')::timestamptz; end if;
 single_media:=case when jsonb_typeof(dp->'media')='array' then jsonb_array_length(dp->'media')=1 else false end;
 if single_media then media:=dp->'media'->0; end if;
 target_id:=coalesce(p_job->'result'->>'original_row_id',p_job->'spec'->>'original_row_id',
                     p_job->'spec'->>'original_job_id',dp->>'handoff_id');
 select h.* into origin from public.agent_handoffs h
 where h.kind='task' and
  (h.id::text=target_id or (h.spec->>'type'='social_post' and
   (h.id::text=p_job->>'id' or h.content_item_id=p_item or h.result->>'content_item_id'=p_item::text)))
 order by (h.id::text=target_id) desc nulls last,(h.id::text=p_job->>'id') desc nulls last,
          (h.content_item_id=p_item) desc nulls last,h.created_at desc limit 1;
 production_id:=coalesce(origin.id::text,target_id);
 if p_job->'spec'->>'type'='social_post' then
   production_id:=p_job->>'id'; src:=p_job->'result';
 else src:=origin.result; end if;
 row_maker:=public.hq_agent_name(coalesce(dp->>'made_by',ci.brief->>'made_by',ci.brief->>'maker',
   origin.spec->>'maker',origin.result->>'maker',origin.to_agent,p_maker));
 rel:=coalesce(p_job->'release_piece',p_job->'result');
 sha:=lower(coalesce(media->>'asset_sha256',media->>'sha256',case when media->>'drive_file_id' is null or
    media->>'drive_file_id'=public.hq_export_key(coalesce(src#>>'{fix,new_video_link}',src#>>'{revision,drive_file_id}',src#>>'{floor_delivery,exact_media_url}',src->>'video_link'))
    then coalesce(src#>>'{files,video_sha256}',
   src#>>'{fix,new_sha256}',src#>>'{revision,sha256}',src->>'asset_sha256',src->>'video_sha256') end));
 file_key:=public.hq_export_key(coalesce(media->>'drive_file_id',media->>'url',src#>>'{revision,drive_file_id}',
   src#>>'{fix,new_video_link}',src#>>'{floor_delivery,exact_media_url}',src->>'video_link'));
 pack_key:=public.hq_export_key(coalesce(dp->>'caption_pack_url',dp->>'source_pack_url',dp->>'platform_pack',src#>>'{fix,corrected_pack_link}',src->>'pack_link',src->>'platform_pack',p_review->>'platform_pack',p_review->>'pack_reviewed'));
 posted_sha:=lower(coalesce(rel#>>'{files,video_sha256}',rel->>'asset_sha256',rel->>'video_sha256',rel->>'sha256'));
 posted_file:=public.hq_export_key(coalesce(rel->>'drive_url',rel#>>'{floor_delivery,exact_media_url}',rel->>'drive_file_id'));
 if posted_sha is not null and sha is not null and posted_sha<>sha then return false; end if;
 if posted_file is not null and file_key is not null and posted_file<>file_key
    and (posted_sha is null or sha is null) then return false; end if;
 sha:=coalesce(sha,posted_sha); file_key:=coalesce(file_key,posted_file);
 -- An exact file can be handed to a different job without either item FK.
 -- Limit this lookup to one known brand and a verified hash or Drive file ID.
 brand_id:=coalesce(ci.project_id::text,origin.venue_id::text,p_job->>'venue_id',
   case when jsonb_typeof(p_job->'brand_ids')='array' and jsonb_array_length(p_job->'brand_ids')=1 then p_job->'brand_ids'->>0 end);
 lookup_sha:=coalesce(sha,lower(p_review->>'asset_sha256'));
 lookup_file:=coalesce(file_key,public.hq_export_key(coalesce(p_review->>'asset_reviewed',p_review->>'asset_revision_id')));
 if p_item is null and lookup_sha is not null then sha:=lookup_sha; end if;
 if p_item is null and file_key is null then file_key:=lookup_file; end if;
 -- The original production job owns the manifest. Do not trust a review's
 -- own contributor list or a scheduler's assertion of who made an export.
 tracked := coalesce(src->>'release_revision_required'='true',false) OR src ? 'release_revision';
 revision := src->'release_revision';
 IF coalesce(origin.id::text,production_id) IS NULL AND NOT coalesce(tracked,false)
    AND brand_id IS NOT NULL AND (lookup_sha IS NOT NULL OR lookup_file IS NOT NULL) THEN
   -- A separate unlinked booking can reference the actual file. Never choose
   -- arbitrarily when two original jobs reuse that file with different copy.
   SELECT count(*), (jsonb_agg(h.result)->0)
     INTO match_count, identified
     FROM public.agent_handoffs h
    WHERE h.kind='task' AND h.spec->>'type'='social_post'
      AND h.result->>'release_revision_required'='true'
      AND (h.venue_id::text=brand_id OR (cardinality(h.brand_ids)=1 AND h.brand_ids[1]::text=brand_id))
      AND ((lookup_sha IS NOT NULL AND lookup_sha IN (h.result#>>'{release_revision,media_key}',h.result#>>'{review,asset_sha256}',h.result->>'asset_sha256'))
        OR (lookup_file IS NOT NULL AND lookup_file IN (public.hq_export_key(h.result#>>'{review,asset_reviewed}'),
             split_part(regexp_replace(h.result#>>'{release_revision,media_key}','^drive:',''),'@',1),public.hq_export_key(h.result->>'video_link'))));
   IF match_count>1 THEN RETURN false; END IF;
   IF match_count=1 THEN
     tracked:=true; src:=identified; revision:=src->'release_revision';
   END IF;
 END IF;
 -- A post-item-only edit can precede a manifest or write to the production
 -- job. Do not discard the maker's work. Hold release until the maker attests
 -- to the final content after the edit.
 IF ci.brief ? 'release_revision_refresh_at' THEN
   IF NOT coalesce(pg_input_is_valid(src->>'release_revision_recorded_at','timestamp with time zone'),false)
      OR NOT coalesce(pg_input_is_valid(ci.brief->>'release_revision_refresh_at','timestamp with time zone'),false) THEN RETURN false; END IF;
   IF (src->>'release_revision_recorded_at')::timestamptz < (ci.brief->>'release_revision_refresh_at')::timestamptz THEN RETURN false; END IF;
   tracked:=true;
 END IF;
 tracked := coalesce(tracked,false)
       OR coalesce(origin.created_at >= timestamptz '2026-12-15 23:21:53+00',false)
       OR (p_job#>>'{spec,type}'='social_post' AND CASE WHEN pg_input_is_valid(p_job->>'created_at','timestamptz') THEN (p_job->>'created_at')::timestamptz >= timestamptz '2026-12-15 23:21:53+00' ELSE false END)
       OR CASE WHEN pg_input_is_valid(dp->>'release_changed_at','timestamptz') THEN (dp->>'release_changed_at')::timestamptz >= timestamptz '2026-12-15 23:21:53+00' ELSE false END;
 tracked:=coalesce(tracked,false);
 SELECT array_agg(DISTINCT public.hq_agent_name(a)) FILTER (WHERE public.hq_agent_name(a) IS NOT NULL)
   INTO contributors FROM (
     SELECT v.a FROM (VALUES (row_maker),(dp->>'base_maker'),(src->>'base_maker'),(src->>'fixed_by'),(ci.brief->>'made_by'),(dp->>'made_by'),(src->>'maker'),
       (src->>'script_writer'),(src->>'writer'),(src->>'producer'),(origin.spec->>'writer'),(origin.spec->>'producer'),(p_job#>>'{spec,writer}'),(p_job#>>'{spec,producer}'),(src#>>'{revision,maker}'),(origin.spec->>'script_writer'),(origin.spec->>'maker'),(origin.result->>'maker'),(p_job#>>'{spec,script_writer}')) v(a)
     UNION ALL SELECT jsonb_array_elements_text(CASE WHEN jsonb_typeof(l)='array' THEN l ELSE '[]' END)
       FROM (VALUES (dp->'revision_contributors'),(ci.brief->'revision_contributors'),
          (src->'revision_contributors'),(src#>'{revision,contributors}'),(revision->'contributors')) lists(l)
   ) authors;
 IF tracked THEN
   current_id:=nullif(btrim(revision->>'id'),'');
   IF current_id IS NULL OR coalesce(jsonb_typeof(revision->'contributors'),'') <> 'array'
      OR NOT coalesce(revision->>'media_key' ~ '^(?:[0-9a-f]{64}|(?:drive:)?[A-Za-z0-9_-]{10,}@[A-Za-z0-9_.:-]+|text-only)$',false)
      OR NOT coalesce(revision->>'copy_key' ~ '^[0-9a-f]{64}$',false) THEN RETURN false; END IF;
   SELECT count(*)=0 OR bool_or(a IS DISTINCT FROM public.hq_agent_name(a) OR a IS NULL), array_agg(a)
     INTO invalid_authorship,declared_names
     FROM jsonb_array_elements_text(revision->'contributors') a;
   IF invalid_authorship OR NOT coalesce(contributors <@ declared_names,false) THEN RETURN false; END IF;
   -- A legacy slot labelled "text" may contain a picture. Text-only requires
   -- the actual per-destination format map and no selected media.
   IF revision->>'media_key'='text-only' THEN
     containers:=coalesce(revision->'containers',origin.spec->'containers',p_job#>'{spec,containers}');
     IF containers IS NULL AND lower(coalesce(origin.spec->>'format',p_job#>>'{spec,format}','')) IN ('text-only','text_only','text_post') THEN
       SELECT jsonb_object_agg(p,'text-only') INTO containers FROM unnest(
         CASE WHEN cardinality(p_platforms)>0 THEN p_platforms ELSE ARRAY['default'] END) p;
     END IF;
     IF sha IS NOT NULL OR file_key IS NOT NULL OR dp->'media' NOT IN ('[]'::jsonb,'null'::jsonb)
        OR ci.format::text IN ('image','single_image','carousel','short','short video','reel','video','long_form','pin')
        OR coalesce(jsonb_typeof(containers),'')<>'object' THEN RETURN false; END IF;
     IF containers='{}'::jsonb OR EXISTS (
       SELECT 1 FROM jsonb_each_text(containers) c WHERE c.value IS DISTINCT FROM 'text-only')
       OR EXISTS (SELECT 1 FROM unnest(p_platforms) p WHERE NOT (containers ? lower(p))) THEN RETURN false; END IF;
     IF EXISTS (SELECT 1 FROM (VALUES (src->'assets'),(src->'media'),(src->'images'),(src->'video_link'),
        (src->'drive_file_id'),(src->'asset_urls'),(ci.brief->'asset_urls'),(ci.brief->'drive_file_id')) m(v)
        WHERE v IS NOT NULL AND v NOT IN ('[]','{}','null','""'::jsonb)) THEN RETURN false; END IF;
   END IF;
   -- Cross-check immutable media keys against existing export fields when available.
   IF sha IS NOT NULL AND NOT coalesce(jsonb_typeof(dp->'media')='array' AND NOT single_media,false)
      AND ci.format::text IS DISTINCT FROM 'carousel'
      AND NOT EXISTS (SELECT 1 FROM (VALUES(revision->'media_parts'),(src->'assets'),(src->'media'),(src->'images')) lists(m)
                      WHERE jsonb_array_length(CASE WHEN jsonb_typeof(m)='array' THEN m ELSE '[]' END)>1)
      AND revision->>'media_key' ~ '^[0-9a-f]{64}$' AND sha<>revision->>'media_key' THEN RETURN false; END IF;
   IF file_key IS NOT NULL AND position('@' IN revision->>'media_key')>0
      AND file_key<>split_part(regexp_replace(revision->>'media_key','^drive:',''),'@',1) THEN RETURN false; END IF;
   IF ((jsonb_typeof(p_job#>'{result,scheduled}') IN ('object','array') AND p_job#>'{result,scheduled}' NOT IN ('[]'::jsonb,'{}'::jsonb))
        OR (jsonb_typeof(p_job#>'{result,published}')='array' AND p_job#>'{result,published}'<>'[]'::jsonb)
        OR (jsonb_typeof(p_job#>'{release_piece,scheduled}')='array' AND p_job#>'{release_piece,scheduled}'<>'[]'::jsonb)) THEN
     booking:=coalesce(p_job->'release_piece',p_job->'result');
     IF booking->>'release_revision_id' IS DISTINCT FROM current_id
        OR booking->>'media_key' IS DISTINCT FROM revision->>'media_key'
        OR booking->>'copy_key' IS DISTINCT FROM revision->>'copy_key' THEN RETURN false; END IF;
   END IF;
 END IF;
 for candidate in
   with linked as (
    select h.id,h.to_agent,h.result,h.spec from public.agent_handoffs h
    where h.id is distinct from p_exclude and (
      h.id::text=production_id or h.id::text=p_job->>'id' or
      h.content_item_id=p_item or h.result->>'content_item_id'=p_item::text or
      h.spec->>'content_item_id'=p_item::text or
      h.result->>'original_row_id'=production_id or h.spec->>'original_job_id'=production_id
      or (brand_id is not null and
          (h.venue_id::text=brand_id or (cardinality(h.brand_ids)=1 and h.brand_ids[1]::text=brand_id)) and
          ((lookup_sha is not null and lower(h.result#>>'{review,asset_sha256}')=lookup_sha)
           or (lookup_file is not null and public.hq_export_key(coalesce(h.result#>>'{review,asset_reviewed}',h.result#>>'{review,asset_revision_id}'))=lookup_file)
           or (lookup_sha is not null and (h.result->'review_history') @> jsonb_build_array(jsonb_build_object('asset_sha256',lookup_sha))))))
   ), reviews as (
    select h.result->'review' r from linked h
    union all select r from linked h cross join lateral jsonb_array_elements(
      case when jsonb_typeof(h.result->'review_history')='array' then h.result->'review_history' else '[]' end) r
    union all select r || jsonb_build_object('reviewer',coalesce(r->>'reviewer',h.to_agent))
      from public.agent_handoffs h cross join lateral jsonb_array_elements(
       case when jsonb_typeof(h.result->'pieces')='array' then h.result->'pieces' else '[]' end) r
      where h.id is distinct from p_exclude and r->>'content_item_id'=p_item::text and r?'score'
    union all select jsonb_build_object('reviewer',
       case when ci.quality_notes ~* '^\s*independent review' then substring(lower(ci.quality_notes) from '\mby\s+(claude|chat ?gpt|muse|bingo|grok)\M')
            when dp->>'scored_by'='posting_check' then 'claude' else dp->>'scored_by' end,
       'score',ci.quality_score,'hard_fails',ci.quality_fails,'reviewed_at',dp->>'scored_at',
       'asset_sha256',dp->>'reviewed_asset_sha256','asset_revision_id',dp->>'reviewed_asset_id')
      where ci.quality_score is not null and dp->>'scored_at' is not null
        and (ci.quality_score<80 or cardinality(ci.quality_fails)>0 or dp?'reviewed_asset_sha256' or dp?'reviewed_asset_id')
    union all select p_review
    union all select r from jsonb_array_elements(case when jsonb_typeof(p_job#>'{result,review_history}')='array' then p_job#>'{result,review_history}' else '[]' end) r
   ) select r from reviews where jsonb_typeof(r)='object'
 loop
   rv:=candidate.r;
   by_agent:=public.hq_agent_name(coalesce(rv->>'reviewer',rv->>'reviewed_by',rv->>'by'));
   -- Ignore obsolete scores for other revisions. Legacy rows can still
   -- contribute applicable holds through the existing export/time checks.
   IF rv ? 'release_revision_id' THEN
     IF NOT tracked THEN
       IF rv=p_review THEN RETURN false; END IF;
       CONTINUE;
     END IF;
     IF rv->>'release_revision_id' IS DISTINCT FROM current_id THEN CONTINUE; END IF;
   END IF;
   IF by_agent IS NULL OR row_maker IS NULL OR by_agent=row_maker THEN CONTINUE; END IF;
   score_pass:=public.hq_review_passes(rv,p_platforms);
   if lower(coalesce(rv->>'decision','')) in ('pending_audio','hold','held','revise','replace','fail','reject','rejected') then
      score_pass:=false;
   end if;
   if score_pass is null then continue; end if;
   IF tracked AND score_pass AND rv ? 'scores' AND jsonb_typeof(rv->'scores')='object'
      AND public.hq_review_passes(rv-'score',p_platforms) IS DISTINCT FROM true THEN score_pass:=false; END IF;
   IF tracked AND lower(coalesce(rv->>'decision','')) IN ('pending','pending_review') THEN score_pass:=false; END IF;
   IF tracked AND score_pass AND NOT coalesce(pg_input_is_valid(rv->>'reviewed_at','timestamptz'),false) THEN CONTINUE; END IF;
   exact_revision:=tracked AND rv->>'release_revision_id' IS NOT DISTINCT FROM current_id
       AND rv->>'media_key' IS NOT DISTINCT FROM revision->>'media_key'
       AND rv->>'copy_key' IS NOT DISTINCT FROM revision->>'copy_key';
   IF by_agent=ANY(contributors) OR (score_pass AND tracked AND NOT exact_revision) THEN
     -- If an untracked legacy record identifies another contributor, a
     -- self-pass may not re-enter via the old unversioned fallback path.
     IF score_pass AND by_agent=ANY(contributors) THEN seen_version:=true; END IF;
     CONTINUE;
   END IF;
   rv_sha:=lower(nullif(rv->>'asset_sha256',''));
   rv_key:=public.hq_export_key(coalesce(rv->>'asset_reviewed',rv->>'asset_revision_id',rv->>'drive_url'));
   rv_pack:=public.hq_export_key(coalesce(rv->>'platform_pack',rv->>'pack_reviewed'));
   rv_pack_sha:=lower(coalesce(rv->>'pack_sha256',rv->>'platform_pack_sha256'));
   is_bound:=exact_revision or rv_sha is not null or rv_key is not null or rv_pack is not null;
   seen_version:=seen_version or is_bound;
   if sha is not null and rv_sha is not null and sha<>rv_sha then continue; end if;
   if file_key is not null and rv_key is not null and file_key<>rv_key and
      (sha is null or rv_sha is null or sha<>rv_sha) then continue; end if;
   if pack_key is not null and rv_pack is not null and pack_key<>rv_pack then continue; end if;
   if score_pass and pack_sha is not null and rv_pack_sha is not null and pack_sha<>rv_pack_sha then continue; end if;
   if score_pass and current_pack_time is not null and pg_input_is_valid(rv->>'pack_modified_at','timestamp with time zone') and
      (rv->>'pack_modified_at')::timestamptz < current_pack_time and not coalesce(pack_sha=rv_pack_sha,false) then continue; end if;
   if score_pass and changed_at is not null and
      (not coalesce(pg_input_is_valid(rv->>'reviewed_at','timestamp with time zone'),false) or
       case when pg_input_is_valid(rv->>'reviewed_at','timestamp with time zone') then (rv->>'reviewed_at')::timestamptz < changed_at else true end)
      and not (coalesce(rv_sha=sha,false) and (not pack_changed or coalesce(rv_pack_sha=pack_sha,false))) then continue; end if;
   -- A versioned pass must share an identity with the selected export.
   if score_pass and is_bound and (sha is not null or file_key is not null) and
      not (exact_revision or coalesce(rv_sha=sha,false) or coalesce(rv_key=file_key,false)) then continue; end if;
   -- Unversioned item/booking scores cannot supersede a version-specific decision.
   if score_pass and not is_bound and (sha is not null or file_key is not null) then continue; end if;
   seen_current:=seen_current or is_bound;
   if pg_input_is_valid(rv->>'reviewed_at','timestamp with time zone') then event_at:=(rv->>'reviewed_at')::timestamptz;
   else event_at:='-infinity'; end if;
   if score_pass and not is_bound then
     legacy_pass_at:=greatest(legacy_pass_at,event_at); continue;
   end if;
   if best is null or event_at>best_at then best:=score_pass; best_at:=event_at;
   elsif event_at=best_at then best:=best and score_pass; end if;
 end loop;
 if not seen_version and legacy_pass_at is not null and (best_at is null or legacy_pass_at>best_at) then
    if changed_at is not null then return true; end if;
    return null;
 end if;
 if best is not null then
    if best and seen_version and not seen_current then return false; end if;
    if best and not seen_version and changed_at is null then return null; end if;
    return best;
 end if;
 if tracked or seen_version or changed_at is not null then return false; end if;
 return null;
end
$function$;
