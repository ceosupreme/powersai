CREATE OR REPLACE FUNCTION public.hq_drive_pass_ok(_user_id uuid, _project_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT EXISTS(SELECT 1 FROM auth.users u WHERE u.id=_user_id AND u.deleted_at IS NULL AND (u.banned_until IS NULL OR u.banned_until < now()) AND NOT coalesce(u.is_anonymous,false))
  AND (public.has_role(_user_id,'admin') OR (
    _project_id IS NOT NULL
    AND NOT public.has_role(_user_id,'client')
    AND EXISTS(SELECT 1 FROM public.user_roles WHERE user_id=_user_id)
    AND (EXISTS(SELECT 1 FROM public.venue_assignments WHERE user_id=_user_id AND venue_id=_project_id)
      OR EXISTS(SELECT 1 FROM public.user_venue_roles WHERE user_id=_user_id AND venue_id=_project_id))
    AND EXISTS(SELECT 1 FROM public.brand_kits WHERE project_id=_project_id)));
$$;
REVOKE ALL ON FUNCTION public.hq_drive_pass_ok(uuid,uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.hq_drive_pass_ok(uuid,uuid) TO service_role;

CREATE OR REPLACE FUNCTION public.hq_drive_stored_link_hits(_ids text[])
RETURNS text[] LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT CASE WHEN NOT public.has_role(auth.uid(),'admin') OR coalesce(array_length(_ids,1),0)=0 OR array_length(_ids,1)>100 THEN ARRAY[]::text[] ELSE coalesce((
    SELECT array_agg(DISTINCT i) FROM unnest(_ids) i
    WHERE i ~ '^[A-Za-z0-9_-]{5,200}$' AND (
      EXISTS(SELECT 1 FROM public.agent_handoffs h WHERE concat_ws(' ',h.spec::text,h.result::text,h.result_links::text) ~ ('google\.com/[^"\s<>]*' || i))
      OR EXISTS(SELECT 1 FROM public.action_items a WHERE concat_ws(' ',a.output_url,a.facts,a.detail) ~ ('google\.com/[^"\s<>]*' || i)))
  ), ARRAY[]::text[]) END;
$$;
REVOKE ALL ON FUNCTION public.hq_drive_stored_link_hits(text[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.hq_drive_stored_link_hits(text[]) TO authenticated, service_role;