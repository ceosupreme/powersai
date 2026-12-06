import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/context/AuthContext';
import {
  SLOT_KIND_LABEL, useSlotMutations, useSlotSettings, type SlotKind,
} from '@/hooks/useContentSlots';

const KINDS: SlotKind[] = ['text', 'image', 'carousel', 'video', 'youtube', 'blog'];
const DAYS: { n: number; label: string }[] = [
  { n: 1, label: 'M' }, { n: 2, label: 'T' }, { n: 3, label: 'W' },
  { n: 4, label: 'T' }, { n: 5, label: 'F' }, { n: 6, label: 'S' }, { n: 7, label: 'S' },
];
const MAKERS = [
  { value: 'date_rotation', label: 'Claude / ChatGPT (alternating)' },
  { value: 'picture_week', label: 'ChatGPT (Wed/Sun Claude)' },
  { value: 'claude', label: 'Claude' },
  { value: 'chatgpt', label: 'ChatGPT' },
  { value: 'muse', label: 'Muse' },
  { value: 'grok', label: 'Grok (via Drive)' },
];

export function BrandSlotSettingsCard({ projectId }: { projectId: string }) {
  const { isAdmin } = useAuth();
  const { data: settings = [] } = useSlotSettings(projectId);
  const { saveSetting } = useSlotMutations();
  const [editing, setEditing] = useState<SlotKind | null>(null);
  const [perWeek, setPerWeek] = useState(0);
  const [days, setDays] = useState<number[]>([1, 2, 3, 4, 5, 6, 7]);
  const [maker, setMaker] = useState('date_rotation');

  const byKind = new Map(settings.map((s) => [s.kind, s]));

  const startEdit = (kind: SlotKind) => {
    const cur = byKind.get(kind);
    setEditing(kind);
    setPerWeek(cur?.per_week ?? 0);
    setDays(cur?.days?.length ? cur.days : (kind === 'youtube' ? [6] : [1, 2, 3, 4, 5, 6, 7]));
    setMaker(cur?.maker ?? (kind === 'video' || kind === 'youtube' ? 'muse' : kind === 'blog' ? 'claude' : 'date_rotation'));
  };

  const toggleDay = (n: number) =>
    setDays((d) => (d.includes(n) ? d.filter((x) => x !== n) : [...d, n].sort()));

  return (
    <Card className="bg-card text-card-foreground border-border">
      <CardContent className="p-3 space-y-2">
        <p className="text-sm font-medium text-foreground">Weekly slot settings</p>
        <ul className="divide-y divide-border text-xs">
          {KINDS.map((kind) => {
            const cur = byKind.get(kind);
            const active = editing === kind;
            return (
              <li key={kind} className="py-2 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-medium text-foreground">{SLOT_KIND_LABEL[kind]}</span>
                    <span className="ml-2 text-muted-foreground">
                      {cur && cur.per_week > 0
                        ? `${cur.per_week}/week · ${cur.maker}`
                        : 'Off'}
                    </span>
                  </div>
                  {isAdmin && !active && (
                    <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={() => startEdit(kind)}>
                      Edit
                    </Button>
                  )}
                </div>
                {active && (
                  <div className="space-y-2 rounded border border-border p-2.5 bg-muted/20">
                    <div className="flex flex-wrap items-center gap-2">
                      <label className="flex items-center gap-1.5">
                        <span>Per week</span>
                        <Input type="number" min={0} max={21} value={perWeek}
                          onChange={(e) => setPerWeek(Math.max(0, Math.min(21, Number(e.target.value) || 0)))}
                          className="h-7 w-16 text-xs" />
                      </label>
                      <select className="rounded border bg-background px-2 py-1 text-xs" value={maker} onChange={(e) => setMaker(e.target.value)}>
                        {MAKERS.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
                      </select>
                    </div>
                    <div className="flex flex-wrap items-center gap-1">
                      {DAYS.map((d) => (
                        <button key={d.n} type="button" onClick={() => toggleDay(d.n)}
                          className={`h-7 w-7 rounded border text-xs ${days.includes(d.n) ? 'bg-primary text-primary-foreground border-primary' : 'bg-background border-border'}`}>
                          {d.label}
                        </button>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" className="h-7 text-xs" disabled={saveSetting.isPending}
                        onClick={() => {
                          const backup = maker === 'date_rotation' || maker === 'picture_week' ? 'other' : maker === 'grok' ? 'muse' : null;
                          saveSetting.mutate({ project_id: projectId, kind, per_week: perWeek, days, maker, backup_agent: backup });
                          setEditing(null);
                        }}>
                        Save
                      </Button>
                      <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={() => setEditing(null)}>Cancel</Button>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </CardContent>
    </Card>
  );
}