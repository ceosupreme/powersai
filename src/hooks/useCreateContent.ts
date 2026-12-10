import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { ReadyIdea } from '@/lib/createContent';

const db = supabase as any;
const OPEN = ['new', 'claimed', 'active', 'needs_owner'];
const strings = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string' && !!x.trim()) : []);

/** Every saved idea of this brand that already has a prompt, read page by page under the reader's own access. */
export function useReadyIdeas(projectId: string) {
  return useQuery({
    queryKey: ['create-content', 'ready', projectId],
    enabled: !!projectId,
    staleTime: 30_000,
    queryFn: async (): Promise<ReadyIdea[]> => {
      const rows: ReadyIdea[] = [];
      for (let from = 0; ; from += 500) {
        const { data, error } = await db.from('content_items')
          .select('id,title,hook,format,purpose_type,idea_score,due_date,tool:generation_prompt->>tool,est_cost:generation_prompt->>est_cost,maker:generation_prompt->>maker,outline:generation_prompt->outline,thumbnails:generation_prompt->thumbnails')
          .eq('project_id', projectId).eq('stage', 'idea')
          .not('generation_prompt->>prompt', 'is', null)
          .or('purpose_type.is.null,purpose_type.neq.daily_post')
          .order('id').range(from, from + 499);
        if (error) throw error;
        for (const r of data ?? []) rows.push({ ...r, outline: strings(r.outline), thumbnails: strings(r.thumbnails) });
        if ((data ?? []).length < 500) return rows;
      }
    },
  });
}

export interface MakingStep {
  id: string; to_agent: string; status: string; title: string; created_at: string; parent_id: string | null;
  spend: { tool?: string; est_cost?: string; post_date?: string } | null;
  hold: boolean; post_date: string | null; canCancel: boolean;
}
export interface MakingPiece { id: string; title: string; format: string | null; steps: MakingStep[] }

/** Pieces of this brand with an open job on the job board, however the job was started. Daily posts are left out. */
export function useBeingMade(projectId: string) {
  return useQuery({
    queryKey: ['create-content', 'making', projectId],
    enabled: !!projectId,
    staleTime: 15_000,
    queryFn: async (): Promise<MakingPiece[]> => {
      const { data, error } = await db.from('agent_handoffs')
        .select('id,to_agent,status,title,created_at,parent_id,content_item_id,spend:spec->spend_approved,hold:spec->>hold_for_owner_review,post_date:spec->>post_date,made_from:spec->>made_from,job_created:spec->>job_created,source:spec->>source')
        .eq('kind', 'task').in('status', OPEN).not('content_item_id', 'is', null)
        .or(`venue_id.eq.${projectId},brand_ids.cs.{${projectId}}`)
        .order('created_at').limit(300);
      if (error) throw error;
      const jobs = (data ?? []).filter((j: any) => j.source !== 'content_studio');
      const ids = [...new Set(jobs.map((j: any) => j.content_item_id as string))];
      if (!ids.length) return [];
      const items = await db.from('content_items').select('id,title,format,purpose_type').in('id', ids);
      if (items.error) throw items.error;
      const out: MakingPiece[] = [];
      for (const it of items.data ?? []) {
        if (it.purpose_type === 'daily_post') continue;
        const steps: MakingStep[] = jobs.filter((j: any) => j.content_item_id === it.id).map((j: any) => ({
          id: j.id, to_agent: j.to_agent, status: j.status, title: j.title, created_at: j.created_at, parent_id: j.parent_id ?? null,
          spend: j.spend && typeof j.spend === 'object' ? j.spend : null,
          hold: j.hold === 'true', post_date: j.post_date ?? null,
          canCancel: j.made_from === 'create_content' && j.job_created === 'true' && j.status === 'new',
        }));
        steps.sort((a, b) => Number(!!a.parent_id) - Number(!!b.parent_id) || a.created_at.localeCompare(b.created_at));
        out.push({ id: it.id, title: it.title, format: it.format, steps });
      }
      return out.sort((a, b) => b.steps[0].created_at.localeCompare(a.steps[0].created_at));
    },
  });
}

/** Helper requests waiting on the owner, and the ones he answered "Not now", by piece. */
export function useMakeRequests(projectId: string) {
  return useQuery({
    queryKey: ['create-content', 'requests', projectId],
    enabled: !!projectId,
    staleTime: 15_000,
    queryFn: async (): Promise<Map<string, 'waiting' | 'declined'>> => {
      const { data, error } = await db.from('action_items')
        .select('facts,approval_status,status,created_at')
        .eq('venue_id', projectId).eq('source', 'your_ok').in('approval_status', ['Pending', 'Rejected'])
        .order('created_at', { ascending: true }).limit(500);
      if (error) throw error;
      const map = new Map<string, 'waiting' | 'declined'>();
      for (const r of data ?? []) {
        try {
          const f = JSON.parse(r.facts ?? '');
          if (f?.kind === 'make' && typeof f.piece_id === 'string') map.set(f.piece_id, r.approval_status === 'Pending' ? 'waiting' : 'declined');
        } catch { /* other approval cards carry other facts */ }
      }
      return map;
    },
  });
}

export interface MakeResult {
  ok: boolean; already?: boolean; requested?: boolean; reason?: string; next_free?: string | null;
  job_id?: string | null; post_date?: string; maker?: string; attached?: boolean; blog_run?: boolean; hold?: boolean;
  spend_approved?: { tool?: string; est_cost?: string };
}

export function useMakePiece() {
  const qc = useQueryClient();
  const refresh = () => {
    for (const key of [['create-content'], ['content-slots'], ['content-studio'], ['production-board-items'], ['waiting-on-me'], ['agent-desk']]) {
      void qc.invalidateQueries({ queryKey: key });
    }
  };
  const make = useMutation({
    mutationFn: async ({ pieceId, postDate }: { pieceId: string; postDate: string }): Promise<MakeResult> => {
      const { data, error } = await db.rpc('hq_make_piece', { _piece: pieceId, _post_date: postDate });
      if (error) throw error;
      return data as MakeResult;
    },
    onSettled: refresh,
  });
  const cancel = useMutation({
    mutationFn: async (jobId: string) => {
      const { error } = await db.rpc('hq_cancel_made_piece', { _job: jobId });
      if (error) throw error;
    },
    onSettled: refresh,
  });
  return { make, cancel };
}
