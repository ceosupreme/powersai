CREATE TABLE public.content360_webhook_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  received_at timestamptz NOT NULL DEFAULT now(),
  last_received_at timestamptz NOT NULL DEFAULT now(),
  delivery_count integer NOT NULL DEFAULT 1,
  event text,
  content360_post_id text,
  account_name text,
  platform text,
  scheduled_at timestamptz,
  published_at timestamptz,
  post_url text,
  error_text text,
  body jsonb,
  raw_body text,
  raw_body_base64 text,
  headers jsonb NOT NULL DEFAULT '{}'::jsonb,
  body_sha256 text NOT NULL,
  dedupe_key text NOT NULL,
  signature_valid boolean,
  CONSTRAINT content360_webhook_events_dedupe_key_key UNIQUE (dedupe_key)
);

COMMENT ON TABLE public.content360_webhook_events IS 'Every webhook notice received from Content360 (app.content360.io), saved as received by the content360-webhook edge function. Insert-only from that function; not yet matched to content_placements.';
COMMENT ON COLUMN public.content360_webhook_events.raw_body IS 'Request body exactly as received (text). NULL only when the body was not valid text; then raw_body_base64 holds the bytes.';
COMMENT ON COLUMN public.content360_webhook_events.body IS 'raw_body parsed as JSON when it is JSON; NULL otherwise.';
COMMENT ON COLUMN public.content360_webhook_events.delivery_count IS 'How many times the same notice (same body, same UTC day) arrived; Content360 retries up to 3 times.';
COMMENT ON COLUMN public.content360_webhook_events.signature_valid IS 'NULL until a Content360 secret is configured and its signing scheme is confirmed.';

CREATE INDEX content360_webhook_events_received_at_idx ON public.content360_webhook_events (received_at DESC);
CREATE INDEX content360_webhook_events_post_id_idx ON public.content360_webhook_events (content360_post_id) WHERE content360_post_id IS NOT NULL;

GRANT SELECT ON public.content360_webhook_events TO authenticated;
GRANT ALL ON public.content360_webhook_events TO service_role;

ALTER TABLE public.content360_webhook_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "admins read content360 webhook events" ON public.content360_webhook_events
  FOR SELECT TO authenticated
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin'::app_role)));