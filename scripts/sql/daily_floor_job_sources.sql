-- Load the current HQ methods as input to existing daily production jobs.
-- The job uses the active methods themselves, including their linked resources.
-- Invoker rights keep brand and document reads within the claimant's visibility.
BEGIN;
CREATE FUNCTION public.hq_load_floor_job_sources()
RETURNS trigger LANGUAGE plpgsql SET search_path = pg_catalog AS $$
DECLARE packet jsonb;
BEGIN
  IF NEW.status IS DISTINCT FROM 'claimed' OR NEW.to_agent NOT IN ('chatgpt','claude') THEN RETURN NEW; END IF;
  IF TG_OP = 'UPDATE' THEN
    IF OLD.status = 'claimed' THEN RETURN NEW; END IF;
  END IF;
  IF NOT (coalesce(NEW.spec->>'type' = 'social_post' AND NEW.spec->>'piece' = 'text', false)
          OR NEW.spec ? 'hq_source_material') THEN RETURN NEW; END IF;
  packet := (select jsonb_build_object(
  'as_of', now(),
  'start_here', (select to_jsonb(d) from (select id,title,version,full_text,external_url from public.knowledge_base where status='active' and 'key:content_standard_start_here'=any(tags) order by updated_at desc limit 1) d),
  'brands', (select jsonb_agg(jsonb_build_object('brand_id',v.id,'brand',v.name,'guides',
    (select jsonb_agg(to_jsonb(d) order by d.subcategory) from (select id,title,subcategory,version,full_text,external_url from public.knowledge_base where venue_id=v.id and status='active' and subcategory in ('brand_content','brand_kit','brand_rules')) d)
  ) order by v.name) from public.venues v where v.id=any(NEW.brand_ids))
));
  IF packet->'start_here' IS NOT DISTINCT FROM 'null'::jsonb THEN
    RAISE EXCEPTION 'The active HQ Start Here method is unavailable for this job';
  END IF;
  NEW.spec := jsonb_set(NEW.spec, '{hq_source_material}', packet);
  RETURN NEW;
END $$;
CREATE TRIGGER load_floor_sources_on_claim BEFORE INSERT OR UPDATE OF status ON public.agent_handoffs
  FOR EACH ROW EXECUTE FUNCTION public.hq_load_floor_job_sources();
COMMIT;
