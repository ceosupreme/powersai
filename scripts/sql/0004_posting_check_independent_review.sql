-- 0004 Posting check: only a review by an agent that did not make a post clears it.
-- Owner decision Dec 6 2026. Applied live to Supreme Team HQ on Dec 6 2026 through the database tool
-- (not a Drizzle migration; recorded here per AGENTS.md). Replaces the body of
-- public.agent_handoffs_c_social_review (previous live md5 782364434aa8641f91fc44a934ff950f) and adds
-- hq_agent_name, hq_review_passes, hq_item_independently_passed and hq_handoff_piece_changed.
-- Tested live with throwaway agent_handoffs rows (all deleted): self scores, failed independent
-- reviews, unreviewed publishing and fix jobs, and pieces changed after clearing are refused;
-- independent reviews on the row, on the post item or per piece, held jobs, non-posting jobs
-- and backfills of past posts pass.


create or replace function public.hq_agent_name(x text)
returns text
language sql
immutable
set search_path to 'public'
as $$
  select case
    when x is null or btrim(x) = '' then null
    when x ~* 'chat ?gpt|openai' then 'chatgpt'
    when x ~* 'claude' then 'claude'
    when x ~* 'muse|bingo' then 'muse'
    when x ~* 'grok' then 'grok'
    when x ~* 'owner|allmighty|jenna|emily' then 'owner'
    else null
  end
$$;

-- Does a review object pass? Every platform that went out (or, with no list, every platform scored)
-- needs 80 or more, and nothing may carry a hard fail. Null when the review has no score at all.
create or replace function public.hq_review_passes(rv jsonb, released_platforms text[] default '{}')
returns boolean
language plpgsql
stable
set search_path to 'public'
as $$
declare
  s numeric;
  plat text;
  v jsonb;
begin
  if rv is null or jsonb_typeof(rv) <> 'object' then return null; end if;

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
    -- a variant that went out must not carry a hard fail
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
$$;

-- Has this post item passed a review by an agent that did not make it?
-- Counts the review saved on the item (quality_notes starting "Independent review <date> by <agent>",
-- or the evening posting check's score) and a passing review on any other job for the same item.
create or replace function public.hq_item_independently_passed(p_item uuid, p_default_maker text, p_exclude uuid default null)
returns boolean
language plpgsql
stable
set search_path to 'public'
as $$
declare
  ci record;
  item_maker text;
  item_reviewer text;
begin
  select id, quality_score, quality_fails, quality_notes, brief into ci from public.content_items where id = p_item;
  if ci.id is null then return false; end if;

  item_maker := coalesce(public.hq_agent_name(coalesce(ci.brief->'daily_post'->>'made_by', ci.brief->>'made_by', ci.brief->>'maker')), p_default_maker);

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
$$;

-- Did an update change the piece itself (not just its booking records)?
create or replace function public.hq_handoff_piece_changed(o public.agent_handoffs, n public.agent_handoffs)
returns boolean
language sql
stable
set search_path to 'public'
as $$
  select o.content_item_id is distinct from n.content_item_id
    or (o.result->>'content_item_id') is distinct from (n.result->>'content_item_id')
    or exists (
      select 1 from unnest(array['captions','caption','post_text','copy','text','headline','hook','asset','assets',
                                 'file','files','manifest','media','image','images','video','videos','variants',
                                 'post_this','post_this_url','post_this_doc_url','slides']) k
      where (o.result->k) is distinct from (n.result->k))
    or (o.result->'floor_delivery'->'exact_media_url') is distinct from (n.result->'floor_delivery'->'exact_media_url')
    or (o.result->'floor_delivery'->'media_md5') is distinct from (n.result->'floor_delivery'->'media_md5')
    or (o.result->'floor_delivery'->'revision') is distinct from (n.result->'floor_delivery'->'revision')
    or exists (
      select 1 from unnest(array['piece','asset','assets','files','posts','pieces','post_this','variants','caption','captions']) k
      where (o.spec->k) is distinct from (n.spec->k))
$$;

create or replace function public.agent_handoffs_c_social_review()
returns trigger
language plpgsql
set search_path to 'public'
as $function$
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
  pd text;
  how_to text;
begin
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
       and not public.hq_handoff_piece_changed(OLD, NEW) then
      return NEW;
    end if;
    if (NEW.result->'review') is not distinct from (OLD.result->'review') then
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

  -- 1. A scored review on this job by an agent that did not make the piece.
  if rv_reviewer is not null and rv_reviewer is distinct from maker and rv_pass is not null then
    if rv_pass then return NEW; end if;
    raise exception 'This post cannot be marked done: the review by %, who did not make it, did not pass (done needs 80 or more on every platform it goes to, and no hard fail). Fix it and have it reviewed again, or replace it. A piece that did not pass is not posted: if nothing passes by posting time, use a piece that already passed or skip the slot, and leave this row not done.', rv_reviewer
      using errcode = 'check_violation';
  end if;

  -- A piece changed after it was cleared must be cleared again by the review in this update (step 1).
  if TG_OP = 'UPDATE' and OLD.status = 'done' then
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
