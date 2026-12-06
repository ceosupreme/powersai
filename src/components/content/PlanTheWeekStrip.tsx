import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Check, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import {
  addDaysISO, formatSlotDate, pacificTodayISO, SLOT_KIND_LABEL,
  useContentSlots, useSlotMutations, type ContentSlotRow,
} from '@/hooks/useContentSlots';

export function PlanTheWeekStrip({ projects }: { projects: { id: string; name: string }[] }) {
  const ids = useMemo(() => projects.map((p) => p.id), [projects]);
  const { data: slots = [] } = useContentSlots(ids);
  const { choose, keepAll } = useSlotMutations();
  const [brandIdx, setBrandIdx] = useState(0);
  const [planFurther, setPlanFurther] = useState(false);
  const [ownSlotId, setOwnSlotId] = useState<string | null>(null);
  const [ownText, setOwnText] = useState('');

  const today = pacificTodayISO();
  const nearEnd = addDaysISO(today, 3);
  const weekEnd = addDaysISO(today, 7);
  const nowMs = Date.now();

  const openSlots = useMemo(() => {
    const maxDate = planFurther ? weekEnd : nearEnd;
    return slots.filter(
      (s) => s.state === 'open' && s.chosen_by !== 'owner' && s.options.length > 0
        && s.post_date >= today && s.post_date <= maxDate && new Date(s.lock_at).getTime() > nowMs,
    );
  }, [slots, planFurther, nearEnd, weekEnd, today, nowMs]);

  const furtherCount = useMemo(
    () => slots.filter((s) => s.state === 'open' && s.chosen_by !== 'owner' && s.options.length > 0 && s.post_date > nearEnd && s.post_date <= weekEnd && new Date(s.lock_at).getTime() > nowMs).length,
    [slots, nearEnd, weekEnd, nowMs],
  );

  const exceptions = useMemo(
    () => slots.filter((s) => s.state === 'exception' && s.post_date >= today),
    [slots, today],
  );

  const byBrand = useMemo(() => {
    const map = new Map<string, { id: string; name: string; rows: ContentSlotRow[] }>();
    for (const s of openSlots) {
      const cur = map.get(s.project_id) ?? { id: s.project_id, name: s.brand_name ?? 'Brand', rows: [] };
      cur.rows.push(s);
      map.set(s.project_id, cur);
    }
    return [...map.values()];
  }, [openSlots]);

  if (byBrand.length === 0 && exceptions.length === 0 && furtherCount === 0) return null;

  const safeIdx = Math.min(brandIdx, Math.max(0, byBrand.length - 1));
  const current = byBrand[safeIdx];

  return (
    <div className="mb-4 rounded-md border border-border bg-muted/30 p-3 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-primary" />
          <p className="text-sm font-semibold text-foreground">Plan the week</p>
          {openSlots.length > 0 && <Badge variant="secondary" className="text-xs">{openSlots.length} open</Badge>}
        </div>
        <div className="flex items-center gap-2">
          {furtherCount > 0 && (
            <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={() => setPlanFurther((v) => !v)}>
              {planFurther ? 'Next 3 days only' : `Plan further (+${furtherCount})`}
            </Button>
          )}
        </div>
      </div>

      {exceptions.length > 0 && (
        <ul className="space-y-1 text-xs text-destructive">
          {exceptions.slice(0, 3).map((e) => (
            <li key={e.id}>
              <strong>{e.brand_name}</strong> ({formatSlotDate(e.post_date)} · {SLOT_KIND_LABEL[e.kind]}): {e.exception}
            </li>
          ))}
        </ul>
      )}

      {current && (
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              {byBrand.length > 1 && (
                <Button size="icon" variant="outline" className="h-7 w-7" aria-label="Previous brand"
                  onClick={() => setBrandIdx((i) => (i - 1 + byBrand.length) % byBrand.length)}>
                  <ChevronLeft className="h-4 w-4" />
                </Button>
              )}
              <span className="text-sm font-medium text-foreground">{current.name}</span>
              {byBrand.length > 1 && (
                <span className="text-xs text-muted-foreground">({safeIdx + 1}/{byBrand.length})</span>
              )}
              {byBrand.length > 1 && (
                <Button size="icon" variant="outline" className="h-7 w-7" aria-label="Next brand"
                  onClick={() => setBrandIdx((i) => (i + 1) % byBrand.length)}>
                  <ChevronRight className="h-4 w-4" />
                </Button>
              )}
            </div>
            <div className="flex flex-col items-end">
              <Button size="sm" variant="outline" className="h-7 text-xs" disabled={keepAll.isPending}
                onClick={() => keepAll.mutate({ projectId: current.id, through: weekEnd })}>
                <Check className="h-3.5 w-3.5 mr-1" />Keep all recommended
              </Button>
              <span className="text-[10px] text-muted-foreground mt-0.5">Skips long YouTube videos</span>
            </div>
          </div>

          <ul className="space-y-2">
            {current.rows.map((slot) => {
              const isYoutube = slot.kind === 'youtube';
              return (
              <li key={slot.id} className="rounded-md border border-border bg-background p-2.5 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-1 text-xs text-muted-foreground">
                  <span className="font-medium text-foreground">
                    {formatSlotDate(slot.post_date)} · {SLOT_KIND_LABEL[slot.kind]}
                    {slot.slot_no > 1 ? ` #${slot.slot_no}` : ''}
                  </span>
                  <div className="flex items-center gap-2">
                    {isYoutube && (
                      <Badge variant="outline" className="text-[10px] border-amber-500/50 text-amber-700 dark:text-amber-400">
                        Waits for your tap
                      </Badge>
                    )}
                    <span>Maker: {slot.maker ?? '—'}</span>
                  </div>
                </div>
                <div className="space-y-1.5">
                  {slot.options.map((opt) => {
                    const isRec = opt.piece_id === slot.recommended_piece_id;
                    return (
                      <button
                        key={opt.piece_id}
                        type="button"
                        disabled={choose.isPending}
                        onClick={() => choose.mutate({ slotId: slot.id, pieceId: opt.piece_id })}
                        className={`w-full text-left rounded border px-2.5 py-2 text-xs transition-colors hover:bg-accent ${
                          isRec ? 'border-primary/50 bg-primary/5' : 'border-border'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="font-medium text-foreground">{opt.title}</span>
                          {isRec && <Badge variant="outline" className="text-[10px] shrink-0 border-primary/40 text-primary">Recommended</Badge>}
                        </div>
                        {opt.why && <p className="text-muted-foreground mt-0.5 line-clamp-1">{opt.why}</p>}
                        {isYoutube && (
                          <div className="mt-1.5 space-y-1 text-[11px] text-muted-foreground">
                            {(opt.tool || opt.est_cost) && (
                              <p className="text-foreground/90">
                                Tool: <strong>{opt.tool ?? slot.maker ?? '—'}</strong>
                                {opt.est_cost ? <> · Est. cost: <strong>{opt.est_cost}</strong></> : null}
                              </p>
                            )}
                            {Array.isArray(opt.outline) && opt.outline.length > 0 && (
                              <div>
                                <span className="font-medium text-foreground/80">Outline:</span>
                                <ol className="list-decimal list-inside pl-1 space-y-0.5">
                                  {opt.outline.map((seg, idx) => <li key={idx}>{seg}</li>)}
                                </ol>
                              </div>
                            )}
                            {Array.isArray(opt.thumbnails) && opt.thumbnails.length > 0 && (
                              <div>
                                <span className="font-medium text-foreground/80">Thumbnails:</span>
                                <ul className="list-disc list-inside pl-1 space-y-0.5">
                                  {opt.thumbnails.slice(0, 3).map((th, idx) => <li key={idx}>{th}</li>)}
                                </ul>
                              </div>
                            )}
                            <p className="text-[10px] text-primary">Tap to pick &amp; approve spend for this tool/cost</p>
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
                {ownSlotId === slot.id ? (
                  <div className="flex gap-1.5">
                    <Input value={ownText} onChange={(e) => setOwnText(e.target.value)} placeholder="Write your own idea…" className="h-8 text-xs" />
                    <Button size="sm" className="h-8 text-xs" disabled={!ownText.trim() || choose.isPending}
                      onClick={() => { choose.mutate({ slotId: slot.id, ownTitle: ownText.trim() }); setOwnSlotId(null); setOwnText(''); }}>
                      Save
                    </Button>
                  </div>
                ) : (
                  <button type="button" className="text-xs text-primary underline"
                    onClick={() => { setOwnSlotId(slot.id); setOwnText(''); }}>
                    Write my own
                  </button>
                )}
              </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}