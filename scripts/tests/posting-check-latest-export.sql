-- Run on an HQ database with an existing venue after applying scripts/sql.
-- psql -v ON_ERROR_STOP=1 -f scripts/tests/posting-check-latest-export.sql
BEGIN;

DO $test$
DECLARE
  project_id uuid;
  item_id uuid := gen_random_uuid();
  review_job uuid := gen_random_uuid();
  scheduler_job uuid := gen_random_uuid();
  first_asset text := 'QAonlyDriveFile_alpha001';
  second_asset text := 'QAonlyDriveFile_bravo002';
  first_hash text := repeat('a', 64);
  second_hash text := repeat('b', 64);
  first_review jsonb;
  later_pass jsonb;
  blocked boolean := false;
BEGIN
  SELECT id INTO STRICT project_id FROM venues ORDER BY id LIMIT 1;
  INSERT INTO content_items (id, project_id, title, stage, quality_score, brief)
  VALUES (
    item_id, project_id, 'Latest export decision regression', 'idea', 84,
    jsonb_build_object('daily_post', jsonb_build_object(
      'made_by', 'muse', 'scored_by', 'posting_check', 'scored_at', '2026-12-10T01:00:00Z',
      'media', jsonb_build_array(jsonb_build_object(
        'kind', 'video', 'drive_file_id', first_asset, 'sha256', first_hash, 'asset_sha256', first_hash
      ))
    ))
  );

  first_review := jsonb_build_object(
    'release_revision_id','qa-v1','media_key',first_hash,'copy_key',repeat('f',64),
    'reviewer', 'chatgpt', 'reviewed_at', '2026-12-10T03:00:00Z',
    'asset_sha256', first_hash, 'asset_revision_id', first_asset,
    'asset_reviewed', 'https://drive.google.com/file/d/' || first_asset || '/view',
    'decision', 'revise', 'pass', false, 'score', 74, 'hard_fails', jsonb_build_array('Revise the claim')
  );
  INSERT INTO agent_handoffs (id, title, from_agent, to_agent, content_item_id, kind, status, spec, result)
  VALUES (review_job, 'Review test export', 'owner', 'muse', item_id, 'task', 'claimed',
          '{"type":"social_post","maker":"muse"}', jsonb_build_object('review',first_review,'release_revision',jsonb_build_object(
            'id','qa-v1','contributors',jsonb_build_array('muse'),'media_key',first_hash,'copy_key',repeat('f',64))));
  IF hq_item_independently_passed(item_id, 'muse') IS DISTINCT FROM false THEN
    RAISE EXCEPTION 'An earlier item score of 84 overrode a later independent hold';
  END IF;

  later_pass := first_review || '{"decision":"pass","pass":true,"score":89,"hard_fails":[]}';
  INSERT INTO agent_handoffs (id, title, from_agent, to_agent, content_item_id, kind, status, spec, result)
  VALUES (scheduler_job, 'Schedule test export', 'owner', 'muse', item_id, 'task', 'claimed',
          '{"type":"schedule","maker":"muse"}', jsonb_build_object(
            'review', later_pass || '{"reviewed_at":"2026-12-10T02:00:00Z"}'
          ));
  BEGIN
    UPDATE agent_handoffs SET status = 'done' WHERE id = scheduler_job;
  EXCEPTION WHEN check_violation THEN
    blocked := true;
  END;
  IF NOT blocked THEN
    RAISE EXCEPTION 'A scheduler accepted a stale pass on its own row';
  END IF;

  UPDATE agent_handoffs
  SET result = jsonb_build_object('review', later_pass || '{"reviewed_at":"2026-12-10T04:00:00Z"}')
  WHERE id = review_job;
  IF hq_item_independently_passed(item_id, 'muse') IS DISTINCT FROM true THEN
    RAISE EXCEPTION 'A subsequent independent pass did not clear the same export';
  END IF;
  UPDATE agent_handoffs SET status = 'done' WHERE id = scheduler_job;

  UPDATE content_items
  SET brief = jsonb_set(brief, '{daily_post,media}', jsonb_build_array(jsonb_build_object(
    'kind', 'video', 'drive_file_id', second_asset, 'sha256', second_hash, 'asset_sha256', second_hash
  )))
  WHERE id = item_id;
  IF hq_item_independently_passed(item_id, 'muse') IS DISTINCT FROM false THEN
    RAISE EXCEPTION 'Changing the export carried an old pass forward';
  END IF;
END
$test$;

ROLLBACK;
