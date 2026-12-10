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
   if by_agent is null or row_maker is null or by_agent=row_maker then continue; end if;
   score_pass:=public.hq_review_passes(rv,p_platforms);
   if lower(coalesce(rv->>'decision','')) in ('pending_audio','hold','held','revise','replace','fail','reject','rejected') then
      score_pass:=false;
   end if;
   if score_pass is null then continue; end if;
   rv_sha:=lower(nullif(rv->>'asset_sha256',''));
   rv_key:=public.hq_export_key(coalesce(rv->>'asset_reviewed',rv->>'asset_revision_id',rv->>'drive_url'));
   rv_pack:=public.hq_export_key(coalesce(rv->>'platform_pack',rv->>'pack_reviewed'));
   rv_pack_sha:=lower(coalesce(rv->>'pack_sha256',rv->>'platform_pack_sha256'));
   is_bound:=rv_sha is not null or rv_key is not null or rv_pack is not null;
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
      not (coalesce(rv_sha=sha,false) or coalesce(rv_key=file_key,false)) then continue; end if;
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
 if seen_version or changed_at is not null then return false; end if;
 return null;
end
$function$;
