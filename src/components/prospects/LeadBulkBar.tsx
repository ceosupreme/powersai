import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { useAuth } from '@/context/AuthContext';
import { salesRpc } from '@/hooks/useSalesDesk';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from '@/hooks/use-toast';
import { Loader2, X } from 'lucide-react';

const LEAD_TYPES = [
  ['no_website', 'No website'],
  ['weak_website', 'Weak website'],
  ['hand_raise', 'They reached out'],
  ['bar_restaurant', 'Bar or restaurant'],
  ['network', 'Someone I know'],
  ['other', 'Other'],
] as const;

export function LeadBulkBar({
  selectedIds,
  people,
  onClear,
}: {
  selectedIds: string[];
  people: { id: string; name: string }[];
  onClear: () => void;
}) {
  const { user, isAdmin } = useAuth();
  const qc = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [assignTo, setAssignTo] = useState('');
  const [leadType, setLeadType] = useState('');
  const [handoffTarget, setHandoffTarget] = useState<string | null>(null);
  const [handoffNote, setHandoffNote] = useState('');

  if (!selectedIds.length) return null;

  const runBulk = async (action: 'assign' | 'make_open' | 'set_lead_type', opts: { target?: string; type?: string; note?: string } = {}) => {
    setBusy(true);
    try {
      const res = await salesRpc('hq_lead_bulk_update', {
        p_ids: selectedIds,
        p_action: action,
        p_target_user: opts.target ?? null,
        p_lead_type: opts.type ?? null,
        p_handoff_note: opts.note ?? null,
      }) as { updated: number; handoffs: number };
      await Promise.all([
        qc.invalidateQueries({ queryKey: ['prospects'] }),
        qc.invalidateQueries({ queryKey: ['sales-activity'] }),
        qc.invalidateQueries({ queryKey: ['prospect_activity'] }),
      ]);
      toast({ title: `Updated ${res.updated} lead${res.updated === 1 ? '' : 's'}${res.handoffs ? ` (${res.handoffs} handed off)` : ''}` });
      setHandoffTarget(null);
      setHandoffNote('');
      setAssignTo('');
      setLeadType('');
      onClear();
    } catch (e: any) {
      const msg = e?.message ?? 'Try again.';
      if (action === 'assign' && msg.toLowerCase().includes('hand-off note')) {
        setHandoffTarget(opts.target ?? user?.id ?? null);
      } else {
        toast({ title: 'Could not update leads', description: msg, variant: 'destructive' });
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <div className="fixed bottom-16 md:bottom-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-1.5rem)] max-w-3xl rounded-xl border bg-background/95 backdrop-blur shadow-lg p-3 flex flex-wrap items-center gap-2">
        <span className="text-sm font-medium px-2">{selectedIds.length} selected</span>
        {isAdmin ? (
          <div className="flex items-center gap-1.5">
            <select
              aria-label="Assign selected leads to"
              className="h-10 rounded-md border bg-background px-2 text-sm"
              value={assignTo}
              onChange={(e) => {
                const v = e.target.value;
                setAssignTo(v);
                if (v) void runBulk('assign', { target: v });
              }}
              disabled={busy}
            >
              <option value="">Assign to…</option>
              {people.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
        ) : (
          <Button size="sm" className="h-10" disabled={busy} onClick={() => void runBulk('assign', { target: user?.id })}>
            {busy && <Loader2 className="h-4 w-4 mr-1.5 animate-spin" />}Take these
          </Button>
        )}

        <Button size="sm" variant="outline" className="h-10" disabled={busy} onClick={() => void runBulk('make_open')}>
          Make open
        </Button>

        {isAdmin && (
          <select
            aria-label="Set lead type"
            className="h-10 rounded-md border bg-background px-2 text-sm"
            value={leadType}
            onChange={(e) => {
              const v = e.target.value;
              setLeadType(v);
              if (v) void runBulk('set_lead_type', { type: v });
            }}
            disabled={busy}
          >
            <option value="">Set lead type…</option>
            {LEAD_TYPES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        )}

        <Button size="icon" variant="ghost" className="ml-auto h-10 w-10" onClick={onClear} aria-label="Clear selection">
          <X className="h-4 w-4" />
        </Button>
      </div>

      <Dialog open={!!handoffTarget} onOpenChange={(v) => !v && setHandoffTarget(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Add a hand-off note</DialogTitle>
            <DialogDescription>At least one selected lead already has logged activity. Add a short note for the next person.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <Input
              value={handoffNote}
              onChange={(e) => setHandoffNote(e.target.value)}
              placeholder="e.g. Spoke with Maria, wants a call Thursday"
              className="h-11"
            />
            <div className="flex gap-2">
              <Button variant="outline" className="h-11" onClick={() => setHandoffTarget(null)}>Cancel</Button>
              <Button
                className="h-11 flex-1"
                disabled={!handoffNote.trim() || busy}
                onClick={() => handoffTarget && void runBulk('assign', { target: handoffTarget, note: handoffNote.trim() })}
              >
                {busy && <Loader2 className="h-4 w-4 mr-1.5 animate-spin" />}Move leads
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}