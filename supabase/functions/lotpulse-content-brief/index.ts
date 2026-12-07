import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { guardEdgeRequest } from '../_shared/auth-guard.ts';
import { type BriefStore, handleBrief } from './bridge.ts';

Deno.serve(async (req) => {
  const denied = await guardEdgeRequest(req, 'lotpulse-content-brief');
  if (denied) return denied;
  const url = Deno.env.get('SUPABASE_URL');
  const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!url || !key) return Response.json({ error: 'Content Studio is unavailable' }, { status: 503 });
  const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  const store: BriefStore = {
    async insert(idea) {
      const { error } = await db.from('content_items').insert(idea);
      if (error?.code === '23505') return 'duplicate';
      if (error) throw error;
      return 'created';
    },
    async find(projectId, contentId) {
      const { data, error } = await db.from('content_items').select('id,stage,brief')
        .eq('project_id', projectId).eq('id', contentId).maybeSingle();
      if (error) throw error;
      return data ? { id: data.id, stage: data.stage, origin: data.brief?.lotpulse ?? null } : null;
    },
    async placements(projectId, contentId) {
      const { data, error } = await db.from('content_placements').select('channel,status,live_url,verified_at')
        .eq('project_id', projectId).eq('content_item_id', contentId).order('created_at', { ascending: true });
      if (error) throw error;
      return data ?? [];
    },
  };
  return handleBrief(req, Deno.env.get('LOTPULSE_HQ_BRAND_MAP'), store);
});
