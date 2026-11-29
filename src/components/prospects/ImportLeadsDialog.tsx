import { useMemo, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Loader2, Upload } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { salesRpc } from '@/hooks/useSalesDesk';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from '@/hooks/use-toast';
import {
  IMPORT_FIELD_LABELS, guessColumnMapping, parseListText, stageLabel,
  type ImportField,
} from '@/lib/leads';

const LEAD_TYPE_OPTIONS = [
  ['no_website', 'No website'],
  ['weak_website', 'Weak website'],
  ['hand_raise', 'They reached out'],
  ['bar_restaurant', 'Bar or restaurant'],
  ['network', 'Someone I know'],
  ['other', 'Other'],
] as const;

interface PreviewRow {
  index: number;
  business_name: string;
  phone: string | null;
  email: string | null;
  city: string | null;
  status: 'new' | 'duplicate' | 'missing_contact' | 'do_not_contact' | 'invalid';
  reason: string | null;
  existing_status: string | null;
  existing_assigned_to: string | null;
}

interface ImportResult {
  added: number;
  counts: { new: number; duplicate: number; missing_contact: number; do_not_contact: number; invalid: number };
  rows: PreviewRow[];
}

export function ImportLeadsDialog({
  open, onOpenChange, people, names, onStartCalling,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  people: { id: string; name: string }[];
  names: Record<string, string>;
  onStartCalling: () => void;
}) {
  const { user, isAdmin } = useAuth();
  const qc = useQueryClient();
  const [step, setStep] = useState<'input' | 'map' | 'preview' | 'done'>('input');
  const [rawText, setRawText] = useState('');
  const [headers, setHeaders] = useState<string[]>([]);
  const [rows, setRows] = useState<string[][]>([]);
  const [mapping, setMapping] = useState<ImportField[]>([]);
  const [leadType, setLeadType] = useState<string>('no_website');
  const [foundBy, setFoundBy] = useState('');
  const [broughtBy, setBroughtBy] = useState<string>(user?.id ?? '');
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState<ImportResult | null>(null);
  const [doneResult, setDoneResult] = useState<ImportResult | null>(null);

  const reset = () => {
    setStep('input'); setRawText(''); setHeaders([]); setRows([]); setMapping([]);
    setFoundBy(''); setBroughtBy(user?.id ?? ''); setPreview(null); setDoneResult(null);
  };

  const loadText = (text: string) => {
    const parsed = parseListText(text);
    if (!parsed.headers.length || !parsed.rows.length) {
      toast({ title: 'Paste a header row and at least one lead row', variant: 'destructive' });
      return;
    }
    if (parsed.rows.length > 500) {
      toast({ title: 'A list can have at most 500 rows', variant: 'destructive' });
      return;
    }
    setHeaders(parsed.headers);
    setRows(parsed.rows);
    setMapping(guessColumnMapping(parsed.headers));
    setStep('map');
  };

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    const text = await file.text();
    setRawText(text);
    loadText(text);
  };

  const mappedRows = useMemo(() => rows.map((r) => {
    const obj: Record<string, string> = {};
    mapping.forEach((field, i) => {
      if (field !== 'skip' && r[i]) obj[field] = r[i];
    });
    return obj;
  }), [rows, mapping]);

  const hasBusinessCol = mapping.includes('business_name');

  const runServer = async (commit: boolean) => {
    if (!hasBusinessCol) {
      toast({ title: 'Match a column to Business name', variant: 'destructive' });
      return;
    }
    setBusy(true);
    try {
      const res = await salesRpc('hq_lead_import', {
        p_rows: mappedRows,
        p_lead_type: leadType,
        p_found_by: foundBy.trim() || null,
        p_brought_by: isAdmin && broughtBy ? broughtBy : user?.id ?? null,
        p_commit: commit,
      }) as ImportResult;
      if (commit) {
        setDoneResult(res);
        setStep('done');
        void qc.invalidateQueries({ queryKey: ['prospects'] });
        void qc.invalidateQueries({ queryKey: ['sales-activity'] });
      } else {
        setPreview(res);
        setStep('preview');
      }
    } catch (e: any) {
      toast({ title: 'Import failed', description: e?.message ?? 'Try again.', variant: 'destructive' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) reset(); onOpenChange(v); }}>
      <DialogContent className="max-w-2xl max-h-[90dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add a list</DialogTitle>
          <DialogDescription>Paste rows or upload a CSV (up to 500 rows). Duplicates and Do Not Contact leads are skipped.</DialogDescription>
        </DialogHeader>

        {step === 'input' && (
          <div className="space-y-4">
            <div>
              <Label htmlFor="import-csv-file" className="inline-flex items-center gap-2 cursor-pointer rounded-md border px-3 py-2 text-sm hover:bg-muted">
                <Upload className="h-4 w-4" /> Upload CSV file
              </Label>
              <input id="import-csv-file" type="file" accept=".csv,.tsv,.txt" className="hidden" onChange={(e) => void onFile(e.target.files?.[0])} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="import-paste">Or paste rows (with a header line)</Label>
              <Textarea id="import-paste" rows={8} value={rawText} onChange={(e) => setRawText(e.target.value)} placeholder="Business name, Phone, City, Trade" />
            </div>
            <Button className="h-11 w-full" onClick={() => loadText(rawText)} disabled={!rawText.trim()}>Next: match columns</Button>
          </div>
        )}

        {step === 'map' && (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">{rows.length} rows found. Check the column matches:</p>
            <div className="space-y-2">
              {headers.map((h, i) => (
                <div key={i} className="grid grid-cols-2 gap-2 items-center">
                  <span className="text-sm truncate font-medium" title={h}>{h || `Column ${i + 1}`}</span>
                  <select
                    className="h-10 rounded-md border bg-background px-2 text-sm"
                    value={mapping[i] ?? 'skip'}
                    onChange={(e) => setMapping((prev) => prev.map((v, idx) => (idx === i ? (e.target.value as ImportField) : v)))}
                  >
                    {Object.entries(IMPORT_FIELD_LABELS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
                  </select>
                </div>
              ))}
            </div>

            <div className="grid gap-3 sm:grid-cols-2 border-t pt-4">
              <div className="space-y-1">
                <Label htmlFor="import-type">What kind of leads are these?</Label>
                <select id="import-type" className="h-10 w-full rounded-md border bg-background px-2 text-sm" value={leadType} onChange={(e) => setLeadType(e.target.value)}>
                  {LEAD_TYPE_OPTIONS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </select>
              </div>
              <div className="space-y-1">
                <Label htmlFor="import-found-by">Where did they come from?</Label>
                <Input id="import-found-by" value={foundBy} onChange={(e) => setFoundBy(e.target.value)} placeholder="e.g. Facebook group list" className="h-10" />
              </div>
              {isAdmin && (
                <div className="space-y-1 sm:col-span-2">
                  <Label htmlFor="import-brought-by">Who brought them?</Label>
                  <select id="import-brought-by" className="h-10 w-full rounded-md border bg-background px-2 text-sm" value={broughtBy} onChange={(e) => setBroughtBy(e.target.value)}>
                    {people.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
                </div>
              )}
            </div>

            <div className="flex gap-2">
              <Button variant="outline" className="h-11" onClick={() => setStep('input')}>Back</Button>
              <Button className="h-11 flex-1" disabled={busy || !hasBusinessCol} onClick={() => void runServer(false)}>
                {busy && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}Preview before saving
              </Button>
            </div>
          </div>
        )}

        {step === 'preview' && preview && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <Badge variant="default">New: {preview.counts.new}</Badge>
              <Badge variant="secondary">Already in HQ: {preview.counts.duplicate}</Badge>
              <Badge variant="outline">Missing phone & email: {preview.counts.missing_contact}</Badge>
              <Badge variant="destructive">Do not contact: {preview.counts.do_not_contact}</Badge>
            </div>
            <ul className="max-h-64 overflow-y-auto divide-y border rounded-md text-sm">
              {preview.rows.slice(0, 100).map((r) => (
                <li key={r.index} className="p-2.5 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-medium truncate">{r.business_name || '(no name)'}</p>
                    <p className="text-xs text-muted-foreground truncate">{[r.phone, r.email, r.city].filter(Boolean).join(' · ') || 'No contact info'}</p>
                  </div>
                  <div className="text-right shrink-0 text-xs">
                    {r.status === 'new' && <Badge variant="default">New</Badge>}
                    {r.status === 'duplicate' && (
                      <span className="text-muted-foreground">
                        Already in HQ{r.existing_status ? ` · ${stageLabel(r.existing_status as any)}` : ''}{r.existing_assigned_to ? ` · ${names[r.existing_assigned_to] ?? 'Assigned'}` : ''}
                      </span>
                    )}
                    {r.status === 'missing_contact' && <span className="text-muted-foreground">Missing phone & email</span>}
                    {r.status === 'do_not_contact' && <span className="text-destructive">Do not contact</span>}
                    {r.status === 'invalid' && <span className="text-destructive">{r.reason}</span>}
                  </div>
                </li>
              ))}
            </ul>
            <div className="flex gap-2">
              <Button variant="outline" className="h-11" onClick={() => setStep('map')}>Back</Button>
              <Button className="h-11 flex-1" disabled={busy || preview.counts.new === 0} onClick={() => void runServer(true)}>
                {busy && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}Add {preview.counts.new} new lead{preview.counts.new === 1 ? '' : 's'}
              </Button>
            </div>
          </div>
        )}

        {step === 'done' && doneResult && (
          <div className="space-y-4 py-2">
            <p className="text-base font-medium">
              Added {doneResult.added}. Skipped {doneResult.counts.duplicate} already in HQ.
            </p>
            <div className="flex gap-2">
              <Button variant="outline" className="h-11" onClick={() => { reset(); onOpenChange(false); }}>Close</Button>
              <Button className="h-11 flex-1" onClick={() => { reset(); onOpenChange(false); onStartCalling(); }}>Start calling these</Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}