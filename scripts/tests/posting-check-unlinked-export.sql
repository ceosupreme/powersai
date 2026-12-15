-- Release decisions also apply to a booking without a content-item or production-job link.
-- Run after the HQ database fixes with psql -v ON_ERROR_STOP=1.
BEGIN;
DO $test$
DECLARE
  venue uuid;
  producer uuid := gen_random_uuid();
  booking uuid := gen_random_uuid();
  digest text := repeat('c6', 32);
  blocked boolean := false;
BEGIN
  SELECT id INTO STRICT venue FROM venues ORDER BY id LIMIT 1;
  INSERT INTO agent_handoffs (id, title, venue_id, from_agent, to_agent, kind, status, spec, result)
  VALUES (
    producer, 'Unlinked export review regression', venue, 'owner', 'muse', 'task', 'claimed',
    '{"type":"social_post","maker":"muse"}',
    jsonb_build_object('asset_sha256',digest,'release_revision',jsonb_build_object(
      'id','qa-v1','contributors',jsonb_build_array('muse'),'media_key',digest,'copy_key',repeat('f',64)),
      'review',jsonb_build_object('release_revision_id','qa-v1','media_key',digest,'copy_key',repeat('f',64),
      'reviewer', 'chatgpt', 'score', 74, 'pass', false, 'decision', 'revise',
      'reviewed_at', '2026-12-10T10:00:00Z', 'asset_sha256', digest
    ))
  ), (
    booking, 'Unlinked export booking regression', venue, 'owner', 'claude', 'task', 'claimed',
    '{"type":"schedule","maker":"muse"}',
    jsonb_build_object('asset_sha256', digest, 'review', jsonb_build_object(
      'reviewer', 'claude', 'score', 84, 'pass', true, 'decision', 'pass',
      'reviewed_at', '2026-12-10T09:00:00Z', 'asset_sha256', digest
    ))
  );

  BEGIN
    UPDATE agent_handoffs SET status = 'done' WHERE id = booking;
  EXCEPTION WHEN check_violation THEN
    blocked := true;
  END;
  IF NOT blocked THEN
    RAISE EXCEPTION 'An unlinked booking overrode the later hold on the same export';
  END IF;

  UPDATE agent_handoffs
  SET result = jsonb_set(result, '{review}', (result->'review') ||
    '{"score":91,"pass":true,"decision":"pass","reviewed_at":"2026-12-10T11:00:00Z"}')
  WHERE id = producer;
  UPDATE agent_handoffs SET status = 'done' WHERE id = booking;
END
$test$;
ROLLBACK;
