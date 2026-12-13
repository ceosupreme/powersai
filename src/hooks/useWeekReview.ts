import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { addDaysISO, pacificTodayISO } from '@/hooks/useContentSlots';
import { dailySlots, type WeekSlot, type WeekItem, type WeekPlacement } from '@/lib/weekReview';

const db = supabase as any;
export function useWeekReview(project: string) {
  const today = pacificTodayISO();
  return useQuery({
    queryKey: ['week-review', project, today], enabled: !!project,
    staleTime: 30_000, refetchOnWindowFocus: false,
    queryFn: async () => {
      const result = await db.from('v_content_slots')
        .select('id,project_id,post_date,updated_at,chosen_piece_id,recommended_piece_id,chosen_title,chosen_by,lock_at,locked_at,state,kind,slot_no,job_status,exception,options,history')
        .eq('project_id', project).in('kind', ['image','text'])
        .gte('post_date', addDaysISO(today,1)).lte('post_date', addDaysISO(today,7));
      if (result.error) throw result.error;
      const slots = dailySlots((result.data ?? []).map((s: WeekSlot) => ({
        ...s, history: Array.isArray(s.history) ? s.history : [], options: Array.isArray(s.options) ? s.options : [],
      })));
      const ids = [...new Set(slots.flatMap(s => [s.chosen_piece_id,
        [...s.history].reverse().find(h => h.what === 'week_pick')?.prior_booking_piece_id])
        .filter((x): x is string => !!x))];
      if (!ids.length) return {slots, items: [] as WeekItem[], placements: [] as WeekPlacement[]};
      const [items, placements] = await Promise.all([
        db.from('content_items').select('id,title,updated_at,due_date,stage,brief').eq('project_id',project).in('id',ids),
        db.from('content_placements').select('id,content_item_id,status,scheduled_for,live_url,receipt')
          .eq('channel','facebook').eq('project_id',project).in('content_item_id',ids),
      ]);
      if (items.error || placements.error) throw items.error ?? placements.error;
      return {slots, items: (items.data ?? []) as WeekItem[], placements: (placements.data ?? []) as WeekPlacement[]};
    },
  });
}

export type Decision = {slot: WeekSlot; piece: string | null; action: 'draft'|'pick'|'approve'; copy: Record<string,string>};
export function useSaveWeekReview() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async ({slot,piece,action,copy}: Decision) => {
      const {data,error} = await db.rpc('hq_week_review', {
        _slot:slot.id, _expected:slot.updated_at, _action:action, _piece:piece, _copy:copy,
      });
      if (error) throw error;
      return data;
    },
    onSuccess: async () => {
      await Promise.all(['week-review','content-slots','waiting-on-me'].map(key =>
        client.invalidateQueries({queryKey:[key]})));
    },
  });
}
