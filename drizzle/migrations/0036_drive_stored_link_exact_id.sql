CREATE OR REPLACE FUNCTION public.hq_drive_stored_link_hits(_ids text[])
RETURNS text[] LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT CASE WHEN NOT public.has_role(auth.uid(),'admin') OR coalesce(array_length(_ids,1),0)=0 OR array_length(_ids,1)>100 THEN ARRAY[]::text[] ELSE coalesce((
    SELECT array_agg(DISTINCT i) FROM unnest(_ids) i
    WHERE i ~ '^[A-Za-z0-9_-]{5,200}$' AND (
      EXISTS(SELECT 1 FROM public.agent_handoffs h WHERE concat_ws(' ',h.spec::text,h.result::text,h.result_links::text) ~ ('google\.com/[^"\s<>]*[/=]' || i || '([^A-Za-z0-9_-]|$)'))
      OR EXISTS(SELECT 1 FROM public.action_items a WHERE concat_ws(' ',a.output_url,a.facts,a.detail) ~ ('google\.com/[^"\s<>]*[/=]' || i || '([^A-Za-z0-9_-]|$)')))
  ), ARRAY[]::text[]) END;
$$;