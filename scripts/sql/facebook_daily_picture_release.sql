-- Prospective release control for the Facebook daily-picture lane.
-- Install with the reviewer and publisher accounts provisioned. Historical provider
-- receipts can still be recorded, and existing bookings must be reconciled at source.
BEGIN;

CREATE SCHEMA IF NOT EXISTS hq_release_private;
REVOKE ALL ON SCHEMA hq_release_private FROM PUBLIC, anon, authenticated, service_role;

CREATE TABLE hq_release_private.facebook_picture_reviews (
  placement_id uuid PRIMARY KEY REFERENCES public.content_placements(id) ON DELETE CASCADE,
  reviewer_id uuid NOT NULL,
  reviewer_agent text NOT NULL,
  approved boolean NOT NULL,
  package jsonb NOT NULL,
  reviewed_at timestamptz NOT NULL DEFAULT now()
);
REVOKE ALL ON hq_release_private.facebook_picture_reviews FROM PUBLIC, anon, authenticated, service_role;

-- The caller passes the placement row to allow checking NEW before a booking update.
CREATE FUNCTION hq_release_private.picture_package(p public.content_placements)
RETURNS jsonb LANGUAGE sql STABLE SET search_path = pg_catalog AS $$
  SELECT jsonb_build_object(
    'placement', p.id, 'item', c.id, 'brand', c.project_id, 'day', c.due_date,
    'channel', p.channel, 'account', p.account_label, 'title', c.title,
    'maker', lower(btrim(c.brief #>> '{daily_post,made_by}')),
    'job', h.id, 'assigned_agent', lower(btrim(h.to_agent)),
    'caption', p.receipt->>'caption', 'first_comment', p.receipt->>'first_comment',
    'image', c.brief #> '{daily_post,media,0}'
  )
  FROM public.content_items c
  LEFT JOIN public.agent_handoffs h ON h.id::text = c.brief #>> '{daily_post,handoff_id}'
  WHERE c.id = p.content_item_id AND c.purpose_type = 'daily_post'
    AND c.brief #>> '{daily_post,piece}' = 'text' AND lower(p.channel) = 'facebook'
$$;

-- Reviewer supplies the snapshot actually inspected, including the SHA-256 of the
-- opened image. The publisher must hash the bytes it will upload; a Drive ID alone
-- cannot distinguish an in-place file replacement.
CREATE FUNCTION public.hq_facebook_picture_for_review(_placement uuid)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = pg_catalog AS $$
DECLARE snapshot jsonb;
BEGIN
  IF auth.uid() IS NULL OR nullif(btrim(auth.jwt() #>> '{app_metadata,hq_review_agent}'), '') IS NULL THEN
    RAISE EXCEPTION 'A provisioned reviewer account is required';
  END IF;
  SELECT hq_release_private.picture_package(p) INTO snapshot
    FROM public.content_placements p WHERE p.id = _placement;
  IF snapshot IS NULL THEN RAISE EXCEPTION 'Facebook daily picture not found'; END IF;
  RETURN snapshot;
END $$;

CREATE FUNCTION public.hq_review_facebook_picture(_placement uuid, _inspected jsonb, _approved boolean)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog AS $$
DECLARE
  reviewer text := lower(btrim(auth.jwt() #>> '{app_metadata,hq_review_agent}'));
  snapshot jsonb;
BEGIN
  IF auth.uid() IS NULL OR nullif(reviewer, '') IS NULL OR _approved IS NULL THEN
    RAISE EXCEPTION 'A provisioned reviewer and a review decision are required';
  END IF;
  PERFORM 1 FROM public.content_placements WHERE id = _placement FOR UPDATE;
  snapshot := public.hq_facebook_picture_for_review(_placement);
  IF snapshot IS DISTINCT FROM _inspected THEN RAISE EXCEPTION 'The reviewed package has changed'; END IF;
  IF coalesce(snapshot->>'maker','') = '' OR coalesce(snapshot->>'assigned_agent','') = ''
     OR reviewer IN (snapshot->>'maker', snapshot->>'assigned_agent') THEN
    RAISE EXCEPTION 'The actual maker and assigned producer must be independent of the reviewer';
  END IF;
  IF _approved AND (
      coalesce(snapshot->>'caption','') !~ '[^[:space:]]'
      OR coalesce(snapshot#>>'{image,kind}','') <> 'image'
      OR coalesce(snapshot#>>'{image,drive_file_id}','') = ''
      OR coalesce(snapshot#>>'{image,sha256}','') !~ '^[a-f0-9]{64}$'
    ) THEN RAISE EXCEPTION 'Review the finished image bytes and caption before approving'; END IF;
  INSERT INTO hq_release_private.facebook_picture_reviews
    (placement_id, reviewer_id, reviewer_agent, approved, package)
    VALUES (_placement, auth.uid(), reviewer, _approved, snapshot)
    ON CONFLICT (placement_id) DO UPDATE SET reviewer_id = excluded.reviewer_id,
      reviewer_agent = excluded.reviewer_agent, approved = excluded.approved,
      package = excluded.package, reviewed_at = now();
END $$;

CREATE FUNCTION hq_release_private.check_picture(p public.content_placements)
RETURNS jsonb LANGUAGE plpgsql STABLE SET search_path = pg_catalog AS $$
DECLARE snapshot jsonb := hq_release_private.picture_package(p);
BEGIN
  IF snapshot IS NULL THEN RETURN NULL; END IF;
  IF NOT EXISTS (SELECT FROM hq_release_private.facebook_picture_reviews r
      WHERE r.placement_id = p.id AND r.approved AND r.package = snapshot) THEN
    RAISE EXCEPTION 'Release blocked: the current Facebook picture and caption lack an independent pass';
  END IF;
  RETURN snapshot;
END $$;

CREATE FUNCTION public.hq_facebook_picture_for_booking(_placement uuid, _upload_sha256 text)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = pg_catalog AS $$
DECLARE snapshot jsonb;
BEGIN
  IF auth.uid() IS NULL OR (auth.jwt() #>> '{app_metadata,hq_social_publisher}') IS DISTINCT FROM 'true' THEN
    RAISE EXCEPTION 'A provisioned publisher account is required';
  END IF;
  SELECT hq_release_private.check_picture(p) INTO snapshot FROM public.content_placements p
    WHERE p.id = _placement AND p.status IN ('planned','scheduled');
  IF snapshot IS NULL OR _upload_sha256 IS DISTINCT FROM (snapshot #>> '{image,sha256}') THEN
    RAISE EXCEPTION 'The upload must match the approved image for an open placement';
  END IF;
  RETURN snapshot;
END $$;

CREATE FUNCTION hq_release_private.check_booking_write()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog AS $$
BEGIN
  IF NEW.status <> 'scheduled' THEN RETURN NEW; END IF;
  IF TG_OP = 'UPDATE' THEN
    IF OLD.status = 'scheduled' AND
       ROW(OLD.id, OLD.content_item_id, OLD.project_id, OLD.channel, OLD.account_label,
           OLD.scheduled_for, OLD.receipt->>'caption', OLD.receipt->>'first_comment')
       IS NOT DISTINCT FROM
       ROW(NEW.id, NEW.content_item_id, NEW.project_id, NEW.channel, NEW.account_label,
           NEW.scheduled_for, NEW.receipt->>'caption', NEW.receipt->>'first_comment') THEN
      RETURN NEW;
    END IF;
  END IF;
  PERFORM hq_release_private.check_picture(NEW);
  RETURN NEW;
END $$;
CREATE TRIGGER require_facebook_picture_release BEFORE INSERT OR UPDATE ON public.content_placements
  FOR EACH ROW EXECUTE FUNCTION hq_release_private.check_booking_write();

REVOKE ALL ON ALL FUNCTIONS IN SCHEMA hq_release_private FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.hq_facebook_picture_for_review(uuid),
  public.hq_review_facebook_picture(uuid,jsonb,boolean),
  public.hq_facebook_picture_for_booking(uuid,text) FROM PUBLIC, anon, service_role;
GRANT EXECUTE ON FUNCTION public.hq_facebook_picture_for_review(uuid),
  public.hq_review_facebook_picture(uuid,jsonb,boolean),
  public.hq_facebook_picture_for_booking(uuid,text) TO authenticated;
COMMIT;
