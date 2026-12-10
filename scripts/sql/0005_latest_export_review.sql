-- Read decision time from the review itself. Booking times and generic metadata edits
-- are not evidence of a fresh review.
create or replace function public.hq_export_key(ref text)
returns text language sql immutable set search_path to 'public' as $fn$
 select case when ref ~ '^https?://(drive|docs)\.google\.com/' then
   coalesce(substring(ref from '/d/([[:alnum:]_-]+)'),substring(ref from '[?&]id=([[:alnum:]_-]+)'),nullif(ref,''))
 else nullif(ref,'') end
$fn$;

-- TRUE/FALSE is the controlling decision. NULL leaves the existing unconflicted
-- legacy scoring routes in place. Only the publishing item or its original
-- production task can establish the current export independently of a review.
create or replace function public.hq_export_review_decision(
 p_item uuid, p_maker text, p_job jsonb default null, p_review jsonb default null,
 p_platforms text[] default '{}', p_exclude uuid default null)
returns boolean language plpgsql stable set search_path to 'public' as $fn$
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
 pack_key:=public.hq_export_key(coalesce(dp->>'source_pack_url',dp->>'platform_pack',src#>>'{fix,corrected_pack_link}',src->>'pack_link',src->>'platform_pack'));
 posted_sha:=lower(coalesce(rel#>>'{files,video_sha256}',rel->>'asset_sha256',rel->>'video_sha256',rel->>'sha256'));
 posted_file:=public.hq_export_key(coalesce(rel->>'drive_url',rel#>>'{floor_delivery,exact_media_url}',rel->>'drive_file_id'));
 if posted_sha is not null and sha is not null and posted_sha<>sha then return false; end if;
 if posted_file is not null and file_key is not null and posted_file<>file_key
    and (posted_sha is null or sha is null) then return false; end if;
 sha:=coalesce(sha,posted_sha); file_key:=coalesce(file_key,posted_file);
 for candidate in
   with linked as (
    select h.id,h.to_agent,h.result,h.spec from public.agent_handoffs h
    where h.id is distinct from p_exclude and (
      h.id::text=production_id or h.id::text=p_job->>'id' or
      h.content_item_id=p_item or h.result->>'content_item_id'=p_item::text or
      h.spec->>'content_item_id'=p_item::text or
      h.result->>'original_row_id'=production_id or h.spec->>'original_job_id'=production_id)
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
$fn$;

CREATE OR REPLACE FUNCTION public.hq_review_passes(rv jsonb, released_platforms text[] DEFAULT '{}'::text[])
 RETURNS boolean
 LANGUAGE plpgsql
 STABLE
 SET search_path TO 'public'
AS $function$
declare
  s numeric;
  plat text;
  v jsonb;
begin
  if rv is null or jsonb_typeof(rv) <> 'object' then return null; end if;

  if lower(coalesce(rv->>'decision','')) in ('pending_audio','hold','held','revise','replace','fail','reject','rejected') then return false; end if;
  if coalesce(rv->>'pass', '') = 'false' then return false; end if;
  if coalesce(jsonb_typeof(rv->'hard_fails') = 'array' and jsonb_array_length(rv->'hard_fails') > 0, false) then
    return false;
  end if;

  if coalesce(rv->>'score', '') ~ '^[0-9]+(\.[0-9]+)?$' then
    return (rv->>'score')::numeric >= 80;
  end if;

  if jsonb_typeof(rv->'scores') = 'object' then
    if cardinality(released_platforms) > 0 then
      foreach plat in array released_platforms loop
        if not (case when coalesce(rv->'scores'->>plat, '') ~ '^[0-9]+(\.[0-9]+)?$'
                     then (rv->'scores'->>plat)::numeric >= 80 else false end) then
          return false;
        end if;
      end loop;
    else
      select min(val::numeric) into s from jsonb_each_text(rv->'scores') e(k, val) where val ~ '^[0-9]+(\.[0-9]+)?$';
      if s is null then return null; end if;
      if s < 80 then return false; end if;
    end if;
    if jsonb_typeof(rv->'variants') = 'array' then
      for v in select * from jsonb_array_elements(rv->'variants') loop
        if (cardinality(released_platforms) = 0 or lower(coalesce(v->>'platform', '')) = any(released_platforms))
           and (coalesce(jsonb_typeof(v->'hard_fails') = 'array' and jsonb_array_length(v->'hard_fails') > 0, false)) then
          return false;
        end if;
      end loop;
    end if;
    return true;
  end if;

  if jsonb_typeof(rv->'variants') = 'array' and jsonb_array_length(rv->'variants') > 0 then
    for v in select * from jsonb_array_elements(rv->'variants') loop
      if cardinality(released_platforms) = 0 or lower(coalesce(v->>'platform', '')) = any(released_platforms) then
        if not (case when coalesce(v->>'score', '') ~ '^[0-9]+(\.[0-9]+)?$'
                     then (v->>'score')::numeric >= 80 else false end) then return false; end if;
        if coalesce(jsonb_typeof(v->'hard_fails') = 'array' and jsonb_array_length(v->'hard_fails') > 0, false) then return false; end if;
        if coalesce(v->>'pass', '') = 'false' then return false; end if;
      end if;
    end loop;
    return true;
  end if;

  return null;
end
$function$;

CREATE OR REPLACE FUNCTION public.hq_handoff_piece_changed(o agent_handoffs, n agent_handoffs)
 RETURNS boolean
 LANGUAGE sql
 STABLE
 SET search_path TO 'public'
AS $function$
  select o.content_item_id is distinct from n.content_item_id
    or (o.result->>'content_item_id') is distinct from (n.result->>'content_item_id')
    or exists (
      select 1 from unnest(array['captions','caption','post_text','copy','text','headline','hook','asset','assets',
                                 'file','files','manifest','media','image','images','video','videos','variants',
                                 'post_this','post_this_url','post_this_doc_url','slides']) k
      where (o.result->k) is distinct from (n.result->k))
    or (o.result->>'pack_link') is distinct from (n.result->>'pack_link')
    or (o.result->'revision'->>'drive_file_id') is distinct from (n.result->'revision'->>'drive_file_id')
    or (o.result->'fix'->>'new_sha256') is distinct from (n.result->'fix'->>'new_sha256')
    or (o.result->'fix'->>'corrected_pack_link') is distinct from (n.result->'fix'->>'corrected_pack_link')
    or (o.result->>'asset_sha256') is distinct from (n.result->>'asset_sha256')
    or (o.result->'floor_delivery'->'exact_media_url') is distinct from (n.result->'floor_delivery'->'exact_media_url')
    or (o.result->'floor_delivery'->'media_md5') is distinct from (n.result->'floor_delivery'->'media_md5')
    or (o.result->'floor_delivery'->'revision') is distinct from (n.result->'floor_delivery'->'revision')
    or exists (
      select 1 from unnest(array['piece','asset','assets','files','posts','pieces','post_this','variants','caption','captions']) k
      where (o.spec->k) is distinct from (n.spec->k))
$function$;

CREATE OR REPLACE FUNCTION public.hq_item_independently_passed(p_item uuid, p_default_maker text, p_exclude uuid DEFAULT NULL::uuid)
 RETURNS boolean
 LANGUAGE plpgsql
 STABLE
 SET search_path TO 'public'
AS $function$
declare
  latest boolean;
  ci record;
  item_maker text;
  item_reviewer text;
begin
  select id, quality_score, quality_fails, quality_notes, brief into ci from public.content_items where id = p_item;
  if ci.id is null then return false; end if;

  item_maker := coalesce(public.hq_agent_name(coalesce(ci.brief->'daily_post'->>'made_by', ci.brief->>'made_by', ci.brief->>'maker')), p_default_maker);

  latest:=public.hq_export_review_decision(p_item,item_maker,null,null,'{}',p_exclude);
  if latest is not null then return latest; end if;

  item_reviewer := case
    when coalesce(ci.quality_notes, '') ~* '^\s*independent review'
      then public.hq_agent_name((regexp_match(ci.quality_notes, '\mby\s+(claude|chat ?gpt|muse|bingo|grok)\M', 'i'))[1])
    when ci.brief->'daily_post'->>'scored_by' = 'posting_check' then 'claude'
  end;

  if item_reviewer is not null and item_maker is not null and item_reviewer <> item_maker
     and coalesce(ci.quality_score, 0) >= 80 and coalesce(cardinality(ci.quality_fails), 0) = 0 then
    return true;
  end if;

  return exists (
    select 1 from public.agent_handoffs h
    where h.id is distinct from p_exclude
      and (h.content_item_id = p_item or h.result->>'content_item_id' = p_item::text)
      and jsonb_typeof(h.result->'review') = 'object'
      and public.hq_agent_name(coalesce(h.result->'review'->>'reviewer', h.result->'review'->>'reviewed_by', h.result->'review'->>'by')) is not null
      and public.hq_agent_name(coalesce(h.result->'review'->>'reviewer', h.result->'review'->>'reviewed_by', h.result->'review'->>'by')) is distinct from item_maker
      and coalesce(public.hq_review_passes(h.result->'review', '{}'), false)
  );
end
$function$;

CREATE OR REPLACE FUNCTION public.agent_handoffs_c_social_review()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'public'
AS $function$
declare
  t text;
  is_social boolean;
  is_family boolean;
  released boolean;
  held boolean;
  rel_platforms text[];
  items uuid[];
  missing uuid[];
  maker text;
  rv jsonb;
  rv_reviewer text;
  rv_pass boolean;
  decision boolean;
  piece jsonb;
  item uuid;
  decision_maker text;
  candidates uuid[];
  piece_platforms text[];
  pd text;
  how_to text;
begin
  -- Preserve earlier decisions through normal maker revisions and replacement writes.
  if TG_OP='UPDATE' and ((jsonb_typeof(OLD.result->'review')='object' and OLD.result->'review' is distinct from NEW.result->'review')
     or (jsonb_typeof(OLD.result->'review_history')='array' and not coalesce((NEW.result->'review_history') @> (OLD.result->'review_history'),false))) then
    NEW.result:=jsonb_set(coalesce(NEW.result,'{}'),'{review_history}',(
      select coalesce(jsonb_agg(r order by ord),'[]') from (
        select r,min(pos) ord from jsonb_array_elements(
          (case when jsonb_typeof(OLD.result->'review_history')='array' then OLD.result->'review_history' else '[]' end)
          || (case when jsonb_typeof(NEW.result->'review_history')='array' then NEW.result->'review_history' else '[]' end)
          || (case when jsonb_typeof(OLD.result->'review')='object' then jsonb_build_array(OLD.result->'review') else '[]' end)) with ordinality as prior(r,pos) group by r
      ) versions));
  end if;
  if jsonb_typeof(NEW.result->'review')='object' and not (NEW.result->'review' ? 'reviewed_at')
     and (TG_OP='INSERT' or NEW.result->'review' is distinct from OLD.result->'review') then
    NEW.result:=jsonb_set(NEW.result,'{review,reviewed_at}',to_jsonb(statement_timestamp()));
  end if;
  -- Owner decisions: Nov 27 2026 (agent-made social pieces carry their quality review before done),
  -- Dec 4 2026 (done needs 80 or more and no hard fail; a piece that did not pass is not posted),
  -- Dec 6 2026 (only a review by an agent that did not make the piece clears it; every job that sends
  -- a post out is checked, whatever its label; a piece changed after it was cleared needs a new review).
  -- People working in the HQ app are never blocked.
  if NEW.status is distinct from 'done' or NEW.kind is distinct from 'task' then return NEW; end if;
  if auth.uid() is not null then return NEW; end if;

  t := lower(coalesce(NEW.spec->>'type', ''));
  is_social := (t = 'social_post');
  is_family := coalesce(t ~ '(publish|schedul|book|fix|placement|daily_post_review|daily_post_booking)' and t !~ '(comment|switch|rule)', false);
  released := coalesce(jsonb_typeof(NEW.result->'scheduled') = 'array' and jsonb_array_length(NEW.result->'scheduled') > 0, false)
           or coalesce(jsonb_typeof(NEW.result->'scheduled') = 'object' and NEW.result->'scheduled' <> '{}'::jsonb, false)
           or coalesce(jsonb_typeof(NEW.result->'published') = 'array' and jsonb_array_length(NEW.result->'published') > 0, false);
  if not (is_social or is_family or released) then return NEW; end if;

  -- Backfill of posts that already went out (past dates) stays exempt; the label cannot clear a future post.
  pd := NEW.spec->>'post_date';
  if coalesce(NEW.spec->>'source', '') like 'backfill%'
     and (case when coalesce(pd, '') ~ '^\d{4}-\d{2}-\d{2}$'
               then pd::date < (now() at time zone 'America/Los_Angeles')::date else false end) then
    return NEW;
  end if;

  how_to := 'Leave this row claimed with result.ready_for_review = true. An agent that did not make the piece records the review that clears it: '
         || 'on this row as result.review {reviewer, score, hard_fails, reviewed_at}, or on the post item as quality_score plus quality_notes starting '
         || '"Independent review <date> by <agent>". Who reviews what: Who makes what (key:agent_roster), REVIEWS. Do not schedule it before that review passes. '
         || 'If you did not make this piece, put the maker''s name in result.maker.';

  -- A row that is already done is checked again only when its review is replaced or the piece itself changes.
  if TG_OP = 'UPDATE' and OLD.status = 'done' then
    if (NEW.result->'review') is not distinct from (OLD.result->'review')
       and not public.hq_handoff_piece_changed(OLD, NEW)
       and OLD.result->'scheduled' is not distinct from NEW.result->'scheduled'
       and OLD.result->'published' is not distinct from NEW.result->'published'
       and OLD.result->'pieces' is not distinct from NEW.result->'pieces' then
      return NEW;
    end if;
    if (NEW.result->'review') is not distinct from (OLD.result->'review') and public.hq_handoff_piece_changed(OLD, NEW) then
      raise exception 'This post was already cleared, and this update changes the piece. A changed piece needs a new passing review from an agent that did not make it, in this same update. Otherwise set status back to claimed with result.ready_for_review = true and the reviewer clears it.'
        using errcode = 'check_violation';
    end if;
  end if;

  held := coalesce(jsonb_typeof(NEW.result->'held') = 'array' and jsonb_array_length(NEW.result->'held') > 0, false)
       or coalesce(jsonb_typeof(NEW.result->'skipped'), 'null') <> 'null';
  if not is_social and held and not released then return NEW; end if;

  rel_platforms := array(
    select distinct lower(coalesce(e->>'platform', e->>'channel', e->>'network'))
    from jsonb_array_elements(
      (case when jsonb_typeof(NEW.result->'scheduled') = 'array' then NEW.result->'scheduled' else '[]'::jsonb end)
      || (case when jsonb_typeof(NEW.result->'published') = 'array' then NEW.result->'published' else '[]'::jsonb end)) e
    where coalesce(e->>'platform', e->>'channel', e->>'network') is not null);

  items := array(
    select distinct x::uuid from (
      select NEW.content_item_id::text as x
      union all select NEW.result->>'content_item_id'
      union all select NEW.spec->>'content_item_id'
      union all select e->>'content_item_id' from jsonb_array_elements(case when jsonb_typeof(NEW.spec->'posts') = 'array' then NEW.spec->'posts' else '[]'::jsonb end) e
      union all select e->>'content_item_id' from jsonb_array_elements(case when jsonb_typeof(NEW.spec->'pieces') = 'array' then NEW.spec->'pieces' else '[]'::jsonb end) e
      union all select e->>'content_item_id' from jsonb_array_elements(case when jsonb_typeof(NEW.result->'pieces') = 'array' then NEW.result->'pieces' else '[]'::jsonb end) e
    ) q
    where x ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$');

  maker := public.hq_agent_name(coalesce(
    NEW.spec->>'maker', NEW.result->>'maker', NEW.result->'floor_delivery'->>'maker', NEW.result->'review'->>'maker',
    case when cardinality(items) = 1 then
      (select coalesce(ci.brief->'daily_post'->>'made_by', ci.brief->>'made_by', ci.brief->>'maker') from public.content_items ci where ci.id = items[1]) end,
    case when is_social or t ~ 'fix' or NEW.from_agent = NEW.to_agent then NEW.to_agent else NEW.from_agent end));

  rv := case when jsonb_typeof(NEW.result->'review') = 'object' then NEW.result->'review' end;
  rv_reviewer := public.hq_agent_name(coalesce(rv->>'reviewer', rv->>'reviewed_by', rv->>'by'));
  rv_pass := public.hq_review_passes(rv, rel_platforms);

  -- Resolve the current export before any of the original clearance paths.
  -- For a mixed batch, check the released subset when the booking identifies it.
  candidates:=array(select distinct (e->>'content_item_id')::uuid from jsonb_array_elements(
    (case when jsonb_typeof(NEW.result->'scheduled')='array' then NEW.result->'scheduled' else '[]' end) ||
    (case when jsonb_typeof(NEW.result->'published')='array' then NEW.result->'published' else '[]' end) ||
    (select coalesce(jsonb_agg(p),'[]') from jsonb_array_elements(
        case when jsonb_typeof(NEW.result->'pieces')='array' then NEW.result->'pieces' else '[]' end) p
     where jsonb_typeof(p->'scheduled')='array' and p->'scheduled'<>'[]'::jsonb)) e
    where e->>'content_item_id' ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$');
  if cardinality(candidates)=0 then candidates:=items; end if;
  foreach item in array (case when cardinality(candidates)=0 then array[null::uuid] else candidates end) loop
    select p into piece from jsonb_array_elements(case when jsonb_typeof(NEW.result->'pieces')='array'
      then NEW.result->'pieces' else '[]' end) p where p->>'content_item_id'=item::text limit 1;
    piece_platforms:=array(select distinct lower(coalesce(a->>'platform',a->>'channel',a#>>'{}'))
      from jsonb_array_elements(case when jsonb_typeof(piece->'scheduled')='array' then piece->'scheduled' else '[]' end) a);
    if cardinality(piece_platforms)=0 then piece_platforms:=rel_platforms; end if;
    decision_maker:=coalesce(public.hq_agent_name(piece->>'maker'),maker);
    decision:=public.hq_export_review_decision(item,decision_maker,
       to_jsonb(NEW)||case when piece is null then '{}'::jsonb else jsonb_build_object('release_piece',piece) end,
       case when piece?'score' then piece||jsonb_build_object('reviewer',coalesce(piece->>'reviewer',NEW.to_agent))
            when cardinality(candidates)<=1 then rv end,piece_platforms,NEW.id);
    if decision is false then raise exception 'Release held: this export needs a current passing independent review. An earlier score or another version cannot clear it.'
      using errcode='check_violation'; end if;
  end loop;

  -- 1. A scored review on this job by an agent that did not make the piece.
  if rv_reviewer is not null and rv_reviewer is distinct from maker and rv_pass is not null then
    if rv_pass or (decision is true and cardinality(candidates)<=1) then return NEW; end if;
    raise exception 'This post cannot be marked done: the review by %, who did not make it, did not pass (done needs 80 or more on every platform it goes to, and no hard fail). Fix it and have it reviewed again, or replace it. A piece that did not pass is not posted: if nothing passes by posting time, use a piece that already passed or skip the slot, and leave this row not done.', rv_reviewer
      using errcode = 'check_violation';
  end if;

  -- A piece changed after it was cleared must be cleared again by the review in this update (step 1).
  if TG_OP = 'UPDATE' and OLD.status = 'done' and public.hq_handoff_piece_changed(OLD, NEW) then
    raise exception 'This post was already cleared, and this update changes it without a passing review from an agent that did not make it. %', how_to
      using errcode = 'check_violation';
  end if;

  -- 2. A job that books several pieces: each piece that went out carries its score from this agent, who did not make it.
  if jsonb_typeof(NEW.result->'pieces') = 'array'
     and exists (select 1 from jsonb_array_elements(NEW.result->'pieces') p where coalesce(p->>'score', '') ~ '^[0-9]+(\.[0-9]+)?$')
     and not exists (
       select 1 from jsonb_array_elements(NEW.result->'pieces') p
       where coalesce(jsonb_typeof(p->'scheduled') = 'array' and jsonb_array_length(p->'scheduled') > 0, false)
         and (not (case when coalesce(p->>'score', '') ~ '^[0-9]+(\.[0-9]+)?$' then (p->>'score')::numeric >= 80 else false end)
              or coalesce(jsonb_typeof(p->'hard_fails') = 'array' and jsonb_array_length(p->'hard_fails') > 0, false)
              or public.hq_agent_name(coalesce(p->>'reviewer', NEW.to_agent)) is not distinct from coalesce(public.hq_agent_name(p->>'maker'), maker))) then
    return NEW;
  end if;

  -- 3. The review saved on the post item itself, or on another job for the same post.
  if cardinality(items) > 0 then
    missing := array(select i from unnest(items) i where not public.hq_item_independently_passed(i, maker, NEW.id));
    if cardinality(missing) = 0 then return NEW; end if;
  end if;

  -- Nothing clears it.
  if rv_reviewer is not null and rv_reviewer is not distinct from maker then
    raise exception 'This post cannot be marked done: its review is by %, the agent that made it, and a maker''s own score does not clear a post (owner decision, Dec 6 2026). Keep your own check as result.self_check if you want it kept. %', maker, how_to
      using errcode = 'check_violation';
  end if;
  raise exception 'This post cannot be marked done: no passing review by an agent other than its maker (%) was found on this row, on its post item or on another job for the same post. % If this job sent nothing out, record what was held in result.held or why in result.skipped, and leave result.scheduled and result.published empty.', coalesce(maker, 'unknown'), how_to
    using errcode = 'check_violation',
          hint = coalesce(case when cardinality(missing) > 0 then 'Post items still needing an independent review: ' || array_to_string(missing, ', ') end,
                          'Record the independent review where this check can read it: result.review on this row, or the post item''s quality_score and quality_notes.');
end
$function$;
-- Record a revision boundary on replacement, even on legacy items with an
-- undated passing score. Enriching the same file with its first digest is safe.
create or replace function public.hq_mark_daily_export_change()
returns trigger language plpgsql set search_path to 'public' as $fn$
declare
 o jsonb:=old.brief->'daily_post'; n jsonb:=new.brief->'daily_post';
 om jsonb:=o->'media'; nm jsonb:=n->'media'; media_changed boolean; pack_changed boolean;
begin
 if jsonb_typeof(o) is distinct from 'object' or jsonb_typeof(n) is distinct from 'object' then return new; end if;
 if jsonb_typeof(om) is distinct from 'array' or om='[]' then return new; end if;
 media_changed:=jsonb_typeof(nm) is distinct from 'array' or jsonb_array_length(om) <>
   jsonb_array_length(case when jsonb_typeof(nm)='array' then nm else '[]' end)
   or exists(select 1 from jsonb_array_elements(om) with ordinality x(m,i)
    cross join lateral(select nm->(i::int-1) b) y
    where coalesce(m->>'drive_file_id',m->>'url',m->>'name') is distinct from coalesce(b->>'drive_file_id',b->>'url',b->>'name')
       or (coalesce(m->>'asset_sha256',m->>'sha256') is not null and
         coalesce(m->>'asset_sha256',m->>'sha256') is distinct from coalesce(b->>'asset_sha256',b->>'sha256')));
 pack_changed:=exists(select 1 from unnest(array['source_pack_url','platform_pack','pack_sha256','pack_modified_at','post_this_doc_url']) k
      where o->>k is not null and o->>k is distinct from n->>k);
 if media_changed or pack_changed then
   n:=n||jsonb_build_object('release_changed_at',statement_timestamp(),'release_pack_changed',pack_changed);
 elsif o?'release_changed_at' then
   n:=n||jsonb_build_object('release_changed_at',o->'release_changed_at','release_pack_changed',o->'release_pack_changed');
 end if;
 new.brief:=jsonb_set(new.brief,'{daily_post}',n);
 return new;
end
$fn$;
create or replace trigger content_items_review_export_change before update of brief on public.content_items
for each row when (old.brief is distinct from new.brief) execute function public.hq_mark_daily_export_change();
