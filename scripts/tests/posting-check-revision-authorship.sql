-- Read-only synthetic inputs. The function reads the real gate's schema without
-- creating a post, booking, or publishing receipt.
DO $tests$
DECLARE
  p_item uuid; p_maker text:='muse'; p_job jsonb; p_review jsonb;
  p_exclude uuid; p_platforms text[]:='{}'; manifest jsonb; origin_result jsonb;
  first_review jsonb; observed boolean; expected boolean; scenario text;
BEGIN
  manifest:=jsonb_build_object('id','qa-revision-2','contributors','["muse","chatgpt"]'::jsonb,
     'media_key',repeat('a',64),'copy_key',repeat('b',64));
  origin_result:=jsonb_build_object('release_revision_required',true,'release_revision',manifest,'asset_sha256',repeat('a',64));
  first_review:=jsonb_build_object('release_revision_id','qa-revision-2','media_key',repeat('a',64),
    'copy_key',repeat('b',64),'asset_sha256',repeat('a',64),'reviewer','claude','pass',true,'score',85,
    'reviewed_at','2026-12-15T23:31:00Z');
  FOR scenario,expected IN SELECT * FROM (VALUES
    ('independent pass',true),('original maker',false),('editor alias',false),
    ('stale copy',false),('stale media',false),('prior revision',false),('missing provenance',false),
    ('invalid contributor',false),('empty contributor list',false),('later hold',false),
    ('later independent correction',true),('old unchanged independent pass',true),('text only',true),
    ('current hash mismatch',false),('old-scriptwriter pass',false),('same-row booking mismatch',false),('same-row booking matches',true),
    ('historical different version on untracked job',true),('undeclared text',false),('editor hold',true),('bundle',true)) v(name,allowed)
  LOOP
    p_job:=jsonb_build_object('id',gen_random_uuid()::text,'spec','{"type":"social_post"}'::jsonb,'result',origin_result);
    p_review:=first_review;
    CASE scenario
      WHEN 'original maker' THEN p_review:=p_review || '{"reviewer":"Bingo"}';
      WHEN 'editor alias' THEN p_review:=p_review || '{"reviewer":"OpenAI ChatGPT"}';
      WHEN 'stale copy' THEN p_review:=p_review || jsonb_build_object('copy_key',repeat('f',64));
      WHEN 'stale media' THEN p_review:=p_review || jsonb_build_object('media_key',repeat('f',64));
      WHEN 'current hash mismatch' THEN p_job:=jsonb_set(p_job,'{result,asset_sha256}',to_jsonb(repeat('c',64)));
      WHEN 'prior revision' THEN p_review:=p_review || '{"release_revision_id":"qa-revision-1"}';
      WHEN 'missing provenance' THEN p_job:=p_job || jsonb_build_object('result',origin_result-'release_revision');
      WHEN 'invalid contributor' THEN p_job:=jsonb_set(p_job,'{result,release_revision,contributors}','["unknown"]');
      WHEN 'empty contributor list' THEN p_job:=jsonb_set(p_job,'{result,release_revision,contributors}','[]');
      WHEN 'later hold' THEN p_job:=jsonb_set(p_job,'{result,review_history}',jsonb_build_array(
        first_review || '{"reviewed_at":"2026-12-15T23:32:00Z","decision":"hold","pass":false}'));
      WHEN 'later independent correction' THEN p_job:=jsonb_set(p_job,'{result,review_history}',jsonb_build_array(
        first_review || '{"reviewed_at":"2026-12-15T23:30:00Z","decision":"hold","pass":false}'));
      WHEN 'old unchanged independent pass' THEN
        p_job:=p_job || jsonb_build_object('result',origin_result-'release_revision'-'release_revision_required');
        p_review:=p_review-'release_revision_id'-'copy_key'-'media_key';
      WHEN 'text only','undeclared text' THEN
        p_job:=jsonb_set(p_job,'{result}',(origin_result-'asset_sha256') ||
          jsonb_build_object('release_revision',manifest || '{"media_key":"text-only"}'));
        IF scenario='text only' THEN p_job:=jsonb_set(p_job,'{result,release_revision,containers}','{"threads":"text-only"}'); END IF;
        p_review:=(p_review-'asset_sha256') || '{"media_key":"text-only"}';
      WHEN 'same-row booking mismatch','same-row booking matches' THEN
        p_job:=jsonb_set(p_job,'{result}',origin_result || jsonb_build_object('scheduled',jsonb_build_array('facebook'),
           'release_revision_id','qa-revision-2','copy_key',repeat('b',64),'media_key',repeat('a',64)));
        IF scenario='same-row booking mismatch' THEN p_job:=jsonb_set(p_job,'{result,copy_key}',to_jsonb(repeat('e',64))); END IF;
      WHEN 'historical different version on untracked job' THEN
        p_job:=jsonb_set(p_job,'{result}',(origin_result-'release_revision'-'release_revision_required') ||
           jsonb_build_object('review_history',jsonb_build_array(first_review)));
        p_review:=p_review-'release_revision_id'-'media_key'-'copy_key';
      WHEN 'editor hold' THEN p_job:=jsonb_set(p_job,'{result,review_history}',jsonb_build_array(
        first_review || '{"reviewer":"chatgpt","reviewed_at":"2026-12-15T23:32:00Z","decision":"hold","pass":false}'));
      WHEN 'bundle' THEN
        p_job:=jsonb_set(p_job,'{result,release_revision}',manifest ||
           jsonb_build_object('media_key',repeat('c',64),'media_parts',jsonb_build_array(repeat('a',64),repeat('d',64))));
        p_review:=p_review || jsonb_build_object('media_key',repeat('c',64));
      WHEN 'old-scriptwriter pass' THEN p_job:=jsonb_set(p_job,'{spec,script_writer}','"claude"');
      ELSE NULL;
    END CASE;
    observed:=public.hq_export_review_decision(p_item,p_maker,p_job,p_review,p_platforms,p_exclude);
    IF observed IS DISTINCT FROM expected THEN
      RAISE EXCEPTION 'Scenario %: expected %, got %',scenario,expected,observed;
    END IF;
  END LOOP;
END
$tests$;
