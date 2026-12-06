import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export type SlotKind = 'text' | 'image' | 'carousel' | 'video' | 'blog' | 'youtube';

export interface SlotOption {
  piece_id: string;
  title: string;
  why?: string;
  outline?: string[];
  thumbnails?: string[];
  tool?: string;
  est_cost?: string;
}

export interface ContentSlotRow {
  id: string;
  project_id: string;
  brand_name: string | null;
  post_date: string;
  kind: SlotKind;
  slot_no: number;
  lock_at: string;
  state: 'open' | 'job_sent' | 'exception' | 'cancelled' | 'expired';
  display_state: 'planned' | 'picked' | 'job_sent' | 'made' | 'posted' | 'exception' | 'expired';
  options: SlotOption[];
  recommended_piece_id: string | null;
  recommended_title: string | null;
  chosen_piece_id: string | null;
  chosen_title: string | null;
  choice: 'recommended' | 'alternative' | 'own' | 'auto' | 'bank' | 'existing' | null;
  chosen_by: string | null;
  maker: string | null;
  backup_agent: string | null;
  job_id: string | null;
  job_status: string | null;
  job_agent: string | null;
  exception: string | null;
  drive_brief_status: 'waiting' | 'written' | 'failed' | null;
}

export interface SlotSettingRow {
  id: string;
  project_id: string;
  kind: SlotKind;
  per_week: number;
  days: number[];
  maker: string;
  backup_agent: string | null;
  source: string | null;
}

export const SLOT_KIND_LABEL: Record<SlotKind, string> = {
  text: 'Daily post',
  image: 'Picture',
  carousel: 'Carousel',
  video: 'Video',
  blog: 'Blog',
  youtube: 'Long YouTube video',
};

export const SLOT_STATUS_LABEL: Record<ContentSlotRow['display_state'], string> = {
  planned: 'Planned',
  picked: 'Owner picked',
  job_sent: 'Job sent',
  made: 'Made',
  posted: 'Posted',
  exception: 'Needs attention',
  expired: 'Expired',
};

export function pacificTodayISO(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Los_Angeles' }).format(new Date());
}

export function addDaysISO(iso: string, days: number): string {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(Date.UTC(y ?? 2026, (m ?? 1) - 1, (d ?? 1) + days));
  return dt.toISOString().slice(0, 10);
}

export function formatSlotDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(Date.UTC(y ?? 2026, (m ?? 1) - 1, d ?? 1));
  return dt.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' });
}

export function keptRateStats(slots: ContentSlotRow[]) {
  const cutoff = addDaysISO(pacificTodayISO(), -30);
  let kept = 0, alt = 0, own = 0;
  for (const s of slots) {
    if (s.post_date < cutoff || s.chosen_by !== 'owner') continue;
    if (s.choice === 'recommended') kept++;
    else if (s.choice === 'alternative') alt++;
    else if (s.choice === 'own') own++;
  }
  const total = kept + alt + own;
  const pct = total > 0 ? Math.round((kept / total) * 100) : null;
  return { kept, alt, own, total, pct, runsOnRecs: total >= 5 && (pct ?? 0) >= 85 };
}

export function useContentSlots(projectIds: string[]) {
  const key = [...projectIds].sort().join(',');
  return useQuery({
    queryKey: ['content-slots', key],
    enabled: projectIds.length > 0,
    staleTime: 30_000,
    queryFn: async (): Promise<ContentSlotRow[]> => {
      const since = addDaysISO(pacificTodayISO(), -30);
      const { data, error } = await (supabase as any)
        .from('v_content_slots')
        .select('*')
        .in('project_id', projectIds)
        .gte('post_date', since)
        .order('post_date', { ascending: true })
        .order('kind', { ascending: true })
        .order('slot_no', { ascending: true });
      if (error) throw error;
      return (data ?? []).map((r: any) => ({
        ...r,
        options: Array.isArray(r.options) ? r.options : [],
      }));
    },
  });
}

export function useSlotSettings(projectId: string) {
  return useQuery({
    queryKey: ['content-slot-settings', projectId],
    enabled: !!projectId,
    staleTime: 60_000,
    queryFn: async (): Promise<SlotSettingRow[]> => {
      const { data, error } = await (supabase as any)
        .from('content_slot_settings')
        .select('*')
        .eq('project_id', projectId)
        .order('kind');
      if (error) throw error;
      return data ?? [];
    },
  });
}

export function useSlotMutations() {
  const qc = useQueryClient();
  const refresh = () => {
    qc.invalidateQueries({ queryKey: ['content-slots'] });
    qc.invalidateQueries({ queryKey: ['content-slot-settings'] });
  };

  const choose = useMutation({
    mutationFn: async (p: { slotId: string; pieceId?: string | null; ownTitle?: string | null }) => {
      const { error } = await (supabase as any).rpc('hq_choose_slot', {
        _slot: p.slotId,
        _piece: p.pieceId ?? null,
        _own_title: p.ownTitle ?? null,
      });
      if (error) throw error;
    },
    onSuccess: () => { refresh(); toast.success('Scheduled for that slot.'); },
    onError: (e: any) => toast.error(e?.message ?? 'Could not save choice.'),
  });

  const keepAll = useMutation({
    mutationFn: async (p: { projectId: string; through: string }) => {
      const { data, error } = await (supabase as any).rpc('hq_keep_recommended', {
        _project: p.projectId,
        _through: p.through,
      });
      if (error) throw error;
      return Number(data ?? 0);
    },
    onSuccess: (n) => { refresh(); toast.success(n > 0 ? `Kept recommended for ${n} slots.` : 'Nothing left to confirm.'); },
    onError: (e: any) => toast.error(e?.message ?? 'Could not confirm recommendations.'),
  });

  const move = useMutation({
    mutationFn: async (p: { slotId: string; toDate: string }) => {
      const { error } = await (supabase as any).rpc('hq_move_slot', {
        _slot: p.slotId,
        _to_date: p.toDate,
      });
      if (error) throw error;
    },
    onSuccess: () => { refresh(); toast.success('Moved slot.'); },
    onError: (e: any) => toast.error(e?.message ?? 'Could not move slot.'),
  });

  const saveSetting = useMutation({
    mutationFn: async (row: { project_id: string; kind: SlotKind; per_week: number; days: number[]; maker: string; backup_agent: string | null }) => {
      const { error } = await (supabase as any)
        .from('content_slot_settings')
        .upsert({ ...row, source: 'owner_edit', updated_at: new Date().toISOString() }, { onConflict: 'project_id,kind' });
      if (error) throw error;
      await (supabase as any).rpc('hq_ensure_slots', { _days: 9 });
    },
    onSuccess: () => { refresh(); toast.success('Slot setting saved.'); },
    onError: (e: any) => toast.error(e?.message ?? 'Could not save setting.'),
  });

  return { choose, keepAll, move, saveSetting };
}

export function useHoldAgentLongVideos() {
  const qc = useQueryClient();
  const query = useQuery({
    queryKey: ['app-config', 'hold_agent_long_videos'],
    staleTime: 60_000,
    queryFn: async (): Promise<boolean> => {
      const { data, error } = await supabase
        .from('app_config')
        .select('value')
        .eq('key', 'hold_agent_long_videos')
        .maybeSingle();
      if (error) throw error;
      const val = data?.value as { enabled?: boolean } | null;
      return val?.enabled ?? true;
    },
  });

  const toggle = useMutation({
    mutationFn: async (enabled: boolean) => {
      const { error } = await supabase
        .from('app_config')
        .upsert([{ key: 'hold_agent_long_videos', value: { enabled }, updated_at: new Date().toISOString() }], { onConflict: 'key' });
      if (error) throw error;
      return enabled;
    },
    onSuccess: (enabled) => {
      qc.invalidateQueries({ queryKey: ['app-config', 'hold_agent_long_videos'] });
      toast.success(enabled ? 'Holding finished agent-made long videos for your review.' : 'Hold lifted: December 3 publish rule applies again.');
    },
    onError: (e: any) => toast.error(e?.message ?? 'Could not update setting.'),
  });

  return { enabled: query.data ?? true, isLoading: query.isLoading, toggle };
}