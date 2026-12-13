import { useMemo, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  addDaysISO, formatSlotDate, keptRateStats, pacificTodayISO,
  SLOT_KIND_LABEL, SLOT_STATUS_LABEL, useContentSlots, useSlotMutations,
  type ContentSlotRow,
} from '@/hooks/useContentSlots';

export function NextSevenDaysCalendar({ projectIds, singleBrand = false }: { projectIds: string[]; singleBrand?: boolean }) {
  const { data: slots = [], isLoading } = useContentSlots(projectIds);
  const { move } = useSlotMutations();
  const [movingId, setMovingId] = useState<string | null>(null);

  const today = pacificTodayISO();
  const end = addDaysISO(today, 7);
  const nowMs = Date.now();

  const weekSlots = useMemo(
    () => slots.filter((s) => s.post_date >= today && s.post_date <= end),
    [slots, today, end],
  );

  const byDate = useMemo(() => {
    const map = new Map<string, ContentSlotRow[]>();
    for (const s of weekSlots) {
      const list = map.get(s.post_date) ?? [];
      list.push(s);
      map.set(s.post_date, list);
    }
    return [...map.entries()];
  }, [weekSlots]);

  const stats = useMemo(() => keptRateStats(slots), [slots]);

  if (isLoading) return <p className="text-sm text-muted-foreground">Loading calendar…</p>;

  const openSwapTargets = (slot: ContentSlotRow) =>
    weekSlots.filter(
      (o) => o.id !== slot.id && o.project_id === slot.project_id && o.kind === slot.kind
        && o.chosen_by !== 'owner' && o.state === 'open' && new Date(o.lock_at).getTime() > nowMs,
    );

  return (
    <div className="space-y-3">
      {stats.total > 0 && (
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <span>
            Last 30 days: kept recommended {stats.kept}, picked another {stats.alt}, wrote own {stats.own}
          </span>
          {stats.runsOnRecs && <Badge variant="secondary" className="text-xs">Runs on recommendations</Badge>}
        </div>
      )}

      {byDate.length === 0 ? (
        <Card className="bg-card text-card-foreground border-border">
          <CardContent className="p-4 text-sm text-muted-foreground">
            No slots scheduled for the next 7 days yet. Turn on a post kind in Slot settings to create them.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {byDate.map(([date, rows]) => (
            <Card key={date} className="bg-card text-card-foreground border-border">
              <CardContent className="p-3 space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {formatSlotDate(date)}
                </p>
                <ul className="divide-y divide-border">
                  {rows.map((s) => {
                    const unlocked = s.kind !== 'image' && s.kind !== 'text' && s.chosen_by !== 'owner' && s.state === 'open' && new Date(s.lock_at).getTime() > nowMs;
                    const targets = unlocked ? openSwapTargets(s) : [];
                    const title = s.chosen_title ?? s.recommended_title ?? (s.choice === 'bank' ? 'Maker picks from idea bank' : 'Waiting for story options');
                    const pickWord = s.chosen_by === 'existing' || s.choice === 'existing' ? 'Existing post' : s.chosen_by === 'owner' ? 'Owner picked' : s.choice === 'auto' ? 'Auto-picked' : s.choice === 'bank' ? 'From bank' : 'Planned';
                    return (
                      <li key={s.id} className="py-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs">
                        <div className="min-w-0 space-y-0.5">
                          <div className="flex flex-wrap items-center gap-1.5">
                            {!singleBrand && <span className="font-semibold text-foreground">{s.brand_name}</span>}
                            <Badge variant="outline" className="text-[11px]">{SLOT_KIND_LABEL[s.kind]}</Badge>
                            <span className="text-foreground font-medium truncate">{title}</span>
                          </div>
                          <div className="flex flex-wrap items-center gap-2 text-muted-foreground">
                            <span>{pickWord}</span>
                            {s.maker && <span>· {s.job_agent ?? s.maker}</span>}
                            {s.drive_brief_status === 'waiting' && (
                              <Badge variant="outline" className="text-[10px]">Drive copy waiting</Badge>
                            )}
                            {s.exception && <span className="text-destructive">· {s.exception}</span>}
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <Badge variant={s.display_state === 'exception' ? 'destructive' : s.display_state === 'posted' ? 'default' : 'secondary'} className="text-[11px]">
                            {SLOT_STATUS_LABEL[s.display_state]}
                          </Badge>
                          {targets.length > 0 && (
                            movingId === s.id ? (
                              <select
                                className="rounded border bg-background px-2 py-1 text-xs"
                                defaultValue=""
                                onChange={(e) => {
                                  if (e.target.value) move.mutate({ slotId: s.id, toDate: e.target.value });
                                  setMovingId(null);
                                }}
                                onBlur={() => setMovingId(null)}
                              >
                                <option value="">Move to…</option>
                                {targets.map((t) => (
                                  <option key={t.id} value={t.post_date}>{formatSlotDate(t.post_date)}</option>
                                ))}
                              </select>
                            ) : (
                              <Button size="sm" variant="ghost" className="h-7 px-2 text-xs" onClick={() => setMovingId(s.id)}>
                                Move
                              </Button>
                            )
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
