-- Results attach to their own posts: one link-to-post-id rule shared by results and placements.
CREATE OR REPLACE FUNCTION public.hq_post_key(_platform text, _url text) RETURNS text
LANGUAGE plpgsql IMMUTABLE SET search_path=public AS $$
DECLARE u text := btrim(coalesce(_url,'')); h text; p text := lower(btrim(coalesce(_platform,''))); m text[];
BEGIN
  IF u = '' THEN RETURN NULL; END IF;
  h := lower(substring(u from '^(?:[a-zA-Z]+://)?([^/?#]+)'));
  IF h ~ '(^|\.)(facebook\.com|fb\.watch|fb\.com)$' THEN p := 'facebook';
  ELSIF h ~ '(^|\.)instagram\.com$' THEN p := 'instagram';
  ELSIF h ~ '(^|\.)threads\.(net|com)$' THEN p := 'threads';
  ELSIF h ~ '(^|\.)tiktok\.com$' THEN p := 'tiktok';
  ELSIF h ~ '(^|\.)(pinterest\.[a-z.]+|pin\.it)$' THEN p := 'pinterest';
  ELSIF h ~ '(^|\.)(youtube\.com|youtu\.be)$' THEN p := 'youtube';
  END IF;
  IF p = 'facebook' THEN
    m := coalesce(regexp_match(u, '/posts/([0-9]+)'), regexp_match(u, '[?&]story_fbid=([0-9]+)'), regexp_match(u, '[?&]story_fbid=(pfbid[0-9A-Za-z]+)'),
      regexp_match(u, '[?&]fbid=([0-9]+)'), regexp_match(u, '/reel/([0-9]+)'), regexp_match(u, '/videos/(?:[^/?#]+/)?([0-9]+)'),
      regexp_match(u, '[?&]v=([0-9]+)'), regexp_match(u, '/posts/(pfbid[0-9A-Za-z]+)'), regexp_match(u, '^(?:[a-zA-Z]+://)?[^/]+/([0-9]+)/?(?:[?#].*)?$'));
  ELSIF p = 'instagram' THEN m := regexp_match(u, '/(?:p|reel|reels|tv)/([A-Za-z0-9_-]+)');
  ELSIF p = 'threads' THEN m := regexp_match(u, '/post/([A-Za-z0-9_-]+)');
  ELSIF p = 'tiktok' THEN m := regexp_match(u, '/(?:video|photo)/([0-9]+)');
  ELSIF p = 'pinterest' THEN m := regexp_match(u, '/pin/([0-9]+)');
  ELSIF p = 'youtube' THEN m := coalesce(regexp_match(u, '[?&]v=([A-Za-z0-9_-]{11})'), regexp_match(u, '/shorts/([A-Za-z0-9_-]{11})'), regexp_match(u, 'youtu\.be/([A-Za-z0-9_-]{11})'));
  ELSE RETURN NULL; END IF;
  IF m IS NULL OR m[1] IS NULL THEN RETURN NULL; END IF;
  RETURN p || ':' || m[1];
END $$;

CREATE OR REPLACE FUNCTION public.hq_post_results_attach() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE k text; hits uuid[]; items uuid[];
BEGIN
  IF NEW.owner IS DISTINCT FROM 'ours' OR NEW.placement_id IS NOT NULL OR NEW.content_item_id IS NOT NULL OR NEW.venue_id IS NULL THEN RETURN NEW; END IF;
  BEGIN
    k := public.hq_post_key(NEW.platform, NEW.post_url);
    IF k IS NULL THEN RETURN NEW; END IF;
    SELECT array_agg(p.id), array_agg(p.content_item_id) INTO hits, items FROM public.content_placements p
     WHERE p.project_id = NEW.venue_id AND p.status = 'published'
       AND (public.hq_post_key(p.channel, p.live_url) = k OR (p.platform_post_id IS NOT NULL AND lower(p.channel) || ':' || p.platform_post_id = k));
    IF coalesce(array_length(hits,1),0) = 1 AND items[1] IS NOT NULL THEN
      NEW.placement_id := hits[1]; NEW.content_item_id := items[1];
      NEW.data := coalesce(NEW.data,'{}'::jsonb) || jsonb_build_object('matched_by','post link id','matched_key',k);
    END IF;
  EXCEPTION WHEN OTHERS THEN RETURN NEW;
  END;
  RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS post_results_attach_trg ON public.post_results;
CREATE TRIGGER post_results_attach_trg BEFORE INSERT OR UPDATE ON public.post_results
FOR EACH ROW EXECUTE FUNCTION public.hq_post_results_attach();

-- One-time catch-up for saved rows that are still unattached.
UPDATE public.post_results SET post_url = post_url WHERE owner = 'ours' AND placement_id IS NULL AND content_item_id IS NULL;