REVOKE ALL ON public.content360_webhook_events FROM anon, PUBLIC;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON public.content360_webhook_events FROM authenticated;