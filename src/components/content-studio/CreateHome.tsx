import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Check, Clapperboard, Clock, FileText, Film, Image as ImageIcon, Layers, Loader2, Package } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ProductRunStart } from '@/components/content-studio/ProductRunStart';
import { formatSlotDate, pacificTodayISO, useContentSlots, useHoldAgentLongVideos } from '@/hooks/useContentSlots';
import { useBeingMade, useMakePiece, useMakeRequests, useReadyIdeas, type MakeResult, type MakingPiece } from '@/hooks/useCreateContent';
import {
  CREATE_KINDS, KIND_SLOT, KIND_WORD, alwaysConfirm, goesToOwner, jobStatusWord, kindOfIdea, makerName, needsCostFirst, rankReady, suggestDay,
  type CreateKind, type ReadyIdea, type SlotHint,
} from '@/lib/createContent';
import { cn } from '@/lib/utils';

const KIND_ICON: Record<CreateKind, typeof Film> = { long: Film, short: Clapperboard, picture: ImageIcon, carousel: Layers, blog: FileText, product: Package };
const timeOf = (iso: string) => new Date(iso).toLocaleString('en-US', { timeZone: 'America/Los_Angeles', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
const words = (e: unknown) => (e as { message?: string })?.message || 'That did not go through. Try again.';

interface Sent { title: string; result: MakeResult; at: string }

export function CreateHome({ projectId, brandName, kind, onKind, onOpenItem }: {
  projectId: string; brandName: string; kind: CreateKind | null; onKind: (k: CreateKind | null) => void; onOpenItem: (id: string) => void;
}) {
  const { isAdmin } = useAuth();
  const ideas = useReadyIdeas(projectId);
  const slots = useContentSlots(projectId ? [projectId] : []);
  const making = useBeingMade(projectId);
  const requests = useMakeRequests(projectId);
  const hold = useHoldAgentLongVideos();
  const { make, cancel } = useMakePiece();
  const [sent, setSent] = useState<Sent | null>(null);
  const today = pacificTodayISO();

  const busy = useMemo(() => new Set((making.data ?? []).map((m) => m.id)), [making.data]);
  const byKind = useMemo(() => {
    const map = new Map<CreateKind, ReadyIdea[]>();
    for (const i of ideas.data ?? []) {
      const k = kindOfIdea(i);
      if (!k || busy.has(i.id)) continue;
      map.set(k, [...(map.get(k) ?? []), i]);
    }
    return map;
  }, [ideas.data, busy]);
  const hints = useMemo(() => {
    const map = new Map<string, SlotHint>();
    for (const s of slots.data ?? []) {
      if (s.state !== 'open' || s.post_date < today) continue;
      for (const o of s.options) {
        const recommended = o.piece_id === s.recommended_piece_id;
        const had = map.get(o.piece_id);
        if (!had || s.post_date < had.post_date || (s.post_date === had.post_date && recommended)) map.set(o.piece_id, { why: o.why ?? null, post_date: s.post_date, recommended });
      }
    }
    return map;
  }, [slots.data, today]);
  const readyCount = (k: CreateKind) => (byKind.get(k) ?? []).filter((i) => !needsCostFirst(i, k)).length;

  const undo = async (jobId: string) => {
    try { await cancel.mutateAsync(jobId); setSent(null); toast.success('Cancelled. The idea is back under Ready to make.'); }
    catch (e) { toast.error(words(e)); }
  };

  return <div className="space-y-6">
    <section aria-labelledby="create-kinds" className="space-y-3">
      <h2 id="create-kinds" className="text-xl font-semibold">What are you making?</h2>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
        {CREATE_KINDS.map((k) => {
          const Icon = KIND_ICON[k.key]; const on = kind === k.key; const n = k.key === 'product' ? null : readyCount(k.key);
          return <button key={k.key} type="button" aria-pressed={on} onClick={() => onKind(on ? null : k.key)}
            className={cn('flex min-h-28 flex-col items-start gap-1 rounded-xl border p-3 text-left transition-colors', on ? 'border-primary bg-primary/10' : 'border-border bg-card hover:bg-muted/40')}>
            <Icon className={cn('h-6 w-6', on ? 'text-primary' : 'text-muted-foreground')} />
            <span className="text-base font-semibold leading-tight">{k.label}</span>
            <span className="text-xs text-muted-foreground">{k.hint}</span>
            <span className={cn('mt-auto text-xs font-medium', n ? 'text-primary' : 'text-muted-foreground')}>
              {n == null ? 'Opens the product steps' : ideas.isLoading ? 'Checking…' : n > 0 ? `${n} ready to make` : 'None ready yet'}
            </span>
          </button>;
        })}
      </div>
      {ideas.isError && <p role="alert" className="text-sm text-destructive">Saved ideas could not be loaded. <button className="underline" onClick={() => ideas.refetch()}>Try again</button></p>}
    </section>

    {sent && <SentCard sent={sent} brandName={brandName} holdOn={hold.enabled} onUndo={undo} undoing={cancel.isPending} onClose={() => setSent(null)} />}

    {kind === 'product' && <Card><CardContent className="space-y-3 p-4">
      <h2 className="text-lg font-semibold">Make a product</h2>
      <p className="text-sm text-muted-foreground">Books, printables, courses and guides are made step by step, with your choice at each step. This button starts a new one for {brandName}.</p>
      <ProductRunStart projectId={projectId} entry />
    </CardContent></Card>}

    {kind && kind !== 'product' && <ReadyList key={`${projectId}:${kind}`} kind={kind} ideas={byKind.get(kind) ?? []} hints={hints} loading={ideas.isLoading}
      isOwner={isAdmin} holdOn={hold.enabled} today={today} brandName={brandName}
      slots={(slots.data ?? []).filter((s) => s.kind === KIND_SLOT[kind])} requests={requests.data ?? new Map()}
      onOpenItem={onOpenItem} busy={make.isPending}
      onMake={async (idea, day) => {
        const result = await make.mutateAsync({ pieceId: idea.id, postDate: day });
        if (result.ok && !result.requested && !result.already) setSent({ title: idea.title, result, at: new Date().toISOString() });
        return result;
      }} />}

    <BeingMade pieces={making.data ?? []} loading={making.isLoading} error={making.isError} brandName={brandName} holdOn={hold.enabled} onUndo={undo} undoing={cancel.isPending} />
  </div>;
}

function whereLine(heldForLook: boolean, brandName: string) {
  return heldForLook
    ? 'The finished video will appear in Waiting on me for your look. It is not scheduled until you approve it.'
    : `The finished piece will appear on ${brandName} → Content → Scheduled.`;
}

function SentCard({ sent, brandName, holdOn, onUndo, undoing, onClose }: { sent: Sent; brandName: string; holdOn: boolean; onUndo: (jobId: string) => void; undoing: boolean; onClose: () => void }) {
  const r = sent.result; const spend = r.spend_approved;
  return <Card className="border-primary"><CardContent className="space-y-2 p-4" role="status">
    <p className="flex items-start gap-2 font-semibold"><Check className="mt-0.5 h-5 w-5 shrink-0 text-primary" />{sent.title}</p>
    <p className="text-sm">
      {r.blog_run ? `Sent to ${brandName}'s blog run for ${r.post_date ? formatSlotDate(r.post_date) : 'the chosen day'}.`
        : <>Being made by <strong>{makerName(r.maker)}</strong> · sent {timeOf(sent.at)}{r.post_date ? ` · posts ${formatSlotDate(r.post_date)}` : ''}</>}
    </p>
    {r.attached && <p className="text-sm text-muted-foreground">{makerName(r.maker)} already had a job open for that day, so this idea was added to it. No second job was written.</p>}
    {spend?.est_cost && <p className="text-sm text-muted-foreground">You approved: {spend.tool}. Cost: {spend.est_cost}</p>}
    <p className="text-sm text-muted-foreground">{whereLine(!!r.hold && holdOn, brandName)}</p>
    <div className="flex flex-wrap gap-2 pt-1">
      {r.job_id && <Button asChild variant="outline" className="min-h-11"><Link to={`/agent-desk?task=${r.job_id}`}>Open the job</Link></Button>}
      {r.job_id && !r.attached && <Button variant="ghost" className="min-h-11" disabled={undoing} onClick={() => onUndo(r.job_id!)}>Cancel it</Button>}
      <Button variant="ghost" className="min-h-11" onClick={onClose}>Done</Button>
    </div>
  </CardContent></Card>;
}

function ReadyList({ kind, ideas, hints, loading, isOwner, holdOn, today, brandName, slots, requests, onOpenItem, onMake, busy }: {
  kind: CreateKind; ideas: ReadyIdea[]; hints: Map<string, SlotHint>; loading: boolean; isOwner: boolean; holdOn: boolean; today: string; brandName: string;
  slots: { kind: string; post_date: string; state: string; chosen_by: string | null; chosen_piece_id: string | null }[];
  requests: Map<string, 'waiting' | 'declined'>; onOpenItem: (id: string) => void; busy: boolean;
  onMake: (idea: ReadyIdea, day: string) => Promise<MakeResult>;
}) {
  const [showAll, setShowAll] = useState(false);
  const [search, setSearch] = useState('');
  const ranked = useMemo(() => rankReady(ideas, hints), [ideas, hints]);
  const ready = ranked.filter((i) => !needsCostFirst(i, kind));
  const uncosted = ranked.filter((i) => needsCostFirst(i, kind));
  const found = search.trim() ? ready.filter((i) => i.title.toLowerCase().includes(search.trim().toLowerCase())) : ready;
  const shown = showAll ? found : found.slice(0, 3);
  return <section aria-labelledby="ready-to-make" className="space-y-3">
    <div>
      <h2 id="ready-to-make" className="text-xl font-semibold">Ready to make</h2>
      <p className="mt-1 text-sm text-muted-foreground">These ideas for {brandName} already have their research and prompt. One button sends the job to the maker.</p>
    </div>
    {loading && <p role="status" className="text-sm text-muted-foreground">Loading ready ideas…</p>}
    {!loading && !ready.length && <p className="rounded-xl border border-dashed p-4 text-sm text-muted-foreground">No {KIND_WORD[kind]} is ready for {brandName} yet. Start a new one below.</p>}
    {showAll && ready.length > 3 && <Input aria-label="Search ready ideas" placeholder="Find a ready idea…" value={search} onChange={(e) => setSearch(e.target.value)} />}
    <ul className="space-y-3">
      {shown.map((idea) => <li key={idea.id}><IdeaCard kind={kind} idea={idea} hint={hints.get(idea.id)} isOwner={isOwner} holdOn={holdOn} today={today} slots={slots}
        request={requests.get(idea.id)} onMake={onMake} busy={busy} /></li>)}
    </ul>
    {ready.length > 3 && <Button variant="outline" className="min-h-11 w-full" onClick={() => setShowAll((v) => !v)}>
      {showAll ? 'Show the best three only' : `Show more ready ideas (${ready.length - 3} more)`}
    </Button>}
    {uncosted.length > 0 && <details className="rounded-xl border p-4">
      <summary className="cursor-pointer text-sm font-medium">Needs a cost first ({uncosted.length})</summary>
      <p className="mt-2 text-sm text-muted-foreground">A long video can only be made once its plan names the tool and the cost, so your tap is a real spend yes. Open the plan to finish it.</p>
      <ul className="mt-3 space-y-2">{uncosted.map((i) => <li key={i.id} className="flex flex-wrap items-center justify-between gap-2 border-t pt-2">
        <span className="min-w-0 flex-1 break-words text-sm">{i.title}</span>
        <Button size="sm" variant="outline" className="min-h-10" onClick={() => onOpenItem(i.id)}>Open the plan<ArrowRight className="ml-1 h-3.5 w-3.5" /></Button>
      </li>)}</ul>
    </details>}
  </section>;
}

function IdeaCard({ kind, idea, hint, isOwner, holdOn, today, slots, request, onMake, busy }: {
  kind: CreateKind; idea: ReadyIdea; hint?: SlotHint; isOwner: boolean; holdOn: boolean; today: string;
  slots: { kind: string; post_date: string; state: string; chosen_by: string | null; chosen_piece_id: string | null }[];
  request?: 'waiting' | 'declined'; busy: boolean; onMake: (idea: ReadyIdea, day: string) => Promise<MakeResult>;
}) {
  const [day, setDay] = useState(() => suggestDay(kind, idea, hint, slots, today));
  const [confirm, setConfirm] = useState(false);
  const [working, setWorking] = useState(false);
  const [taken, setTaken] = useState<{ day: string; next: string | null } | null>(null);
  const asks = goesToOwner(kind, idea.est_cost, isOwner);
  const why = hint?.why || idea.hook || (idea.idea_score != null ? `Idea score ${idea.idea_score}` : null);
  const run = async (useDay = day) => {
    if (!useDay || useDay < today) { toast.error('Choose today or a later day.'); return; }
    setWorking(true); setTaken(null);
    try {
      const r = await onMake(idea, useDay);
      if (!r.ok && r.reason === 'day_taken') { setTaken({ day: useDay, next: r.next_free ?? null }); return; }
      setConfirm(false);
      if (r.requested) toast.success('Sent to the owner. It will be made when he approves it in Waiting on me.');
      else if (r.already) toast.info('This piece is already being made. See Being made now below.');
      else toast.success(r.blog_run ? 'Sent to the blog run.' : `Sent to ${makerName(r.maker)}.`);
    } catch (e) { toast.error(words(e)); }
    finally { setWorking(false); }
  };
  const dayField = <label className="block space-y-1">
    <span className="text-sm font-medium">Post day</span>
    <Input type="date" min={today} value={day} onChange={(e) => { setDay(e.target.value); setTaken(null); }} className="min-h-11" />
    <span className="block text-xs text-muted-foreground">{day ? formatSlotDate(day) : 'Choose a day'}. You can change it.{idea.due_date ? ` Planned for ${formatSlotDate(idea.due_date)}.` : ''}</span>
  </label>;
  const takenNote = taken && <div role="alert" className="space-y-2 rounded-lg border border-destructive/40 p-3 text-sm">
    <p>{formatSlotDate(taken.day)} already has a {KIND_WORD[kind]} for this brand, so nothing was sent.</p>
    {taken.next ? <Button size="sm" variant="outline" className="min-h-10" disabled={working} onClick={() => { setDay(taken.next!); void run(taken.next!); }}>Use {formatSlotDate(taken.next)} instead</Button>
      : <p>Choose another day above.</p>}
  </div>;
  const label = asks ? 'Ask the owner to approve' : 'Make this';

  return <Card><CardContent className="space-y-3 p-4">
    <div className="flex items-start justify-between gap-2">
      <h3 className="min-w-0 break-words text-base font-semibold">{idea.title}</h3>
      {hint?.recommended && <Badge variant="outline" className="shrink-0 border-primary/40 text-primary">Recommended</Badge>}
    </div>
    {why && <p className="text-sm"><span className="font-medium">Why this one: </span><span className="text-muted-foreground">{why}</span></p>}
    {idea.outline.length > 0 && <details className="text-sm"><summary className="cursor-pointer font-medium">Outline ({idea.outline.length} parts)</summary>
      <ol className="mt-2 list-decimal space-y-1 pl-5 text-muted-foreground">{idea.outline.map((s, i) => <li key={i}>{s}</li>)}</ol></details>}
    {idea.thumbnails.length > 0 && <details className="text-sm"><summary className="cursor-pointer font-medium">Thumbnail ideas ({idea.thumbnails.length})</summary>
      <ul className="mt-2 list-disc space-y-1 pl-5 text-muted-foreground">{idea.thumbnails.map((s, i) => <li key={i}>{s}</li>)}</ul></details>}
    <dl className="space-y-1 text-sm">
      <div><dt className="inline font-medium">Made by: </dt><dd className="inline text-muted-foreground">{makerName(idea.maker)}{idea.tool ? ` with ${idea.tool}` : ''}</dd></div>
      <div><dt className="inline font-medium">Cost: </dt><dd className="inline text-muted-foreground">{idea.est_cost || 'No cost is saved on this idea'}</dd></div>
    </dl>
    {dayField}
    {!confirm && takenNote}
    {request === 'waiting' ? <p role="status" className="flex items-center gap-2 rounded-lg bg-muted/50 p-3 text-sm"><Clock className="h-4 w-4 shrink-0" />Waiting for the owner's approval in Waiting on me.</p>
      : <>
        {request === 'declined' && <p className="text-sm text-muted-foreground">The owner answered "Not now" last time. You can ask again.</p>}
        <Button className="min-h-12 w-full text-base" disabled={working || busy} onClick={() => (alwaysConfirm(kind) ? setConfirm(true) : void run())}>
          {working && !confirm ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}{label}
        </Button>
        <p className="text-xs text-muted-foreground">
          {asks ? 'This puts one approval card in the owner\'s Waiting on me. Nothing is made until he approves.'
            : alwaysConfirm(kind) ? 'Next you confirm the tool, the cost and the day. Nothing is sent until you say yes.'
            : `This sends the job to ${makerName(idea.maker)} right away. You can undo it until the maker starts.`}
        </p>
      </>}
    <Dialog open={confirm} onOpenChange={(o) => { if (!working) setConfirm(o); }}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{asks ? 'Ask the owner to approve this long video?' : 'Make this long video?'}</DialogTitle>
          <DialogDescription className="break-words">{idea.title}</DialogDescription>
        </DialogHeader>
        <dl className="space-y-3 text-sm">
          <div><dt className="font-medium">Who makes it</dt><dd className="text-muted-foreground">{makerName(idea.maker)}</dd></div>
          <div><dt className="font-medium">Tool</dt><dd className="break-words text-muted-foreground">{idea.tool}</dd></div>
          <div><dt className="font-medium">Cost</dt><dd className="break-words text-muted-foreground">{idea.est_cost}</dd></div>
        </dl>
        {dayField}
        {takenNote}
        <p className="text-sm text-muted-foreground">
          {asks ? 'The owner sees the tool, the cost and the day. The job is sent only when he approves.'
            : holdOn ? 'Your yes is your approval and your spend yes for the tool and cost above. The job goes to the maker right away. The finished video comes back to Waiting on me for your look before it is scheduled.'
            : 'Your yes is your approval and your spend yes for the tool and cost above. The job goes to the maker right away. Your hold is off, so a finished video that passes review is published without waiting on you.'}
        </p>
        <DialogFooter className="gap-2">
          <Button variant="outline" className="min-h-11" disabled={working} onClick={() => setConfirm(false)}>Not now</Button>
          <Button className="min-h-11" disabled={working} onClick={() => void run()}>{working ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}{asks ? 'Send to the owner' : 'Yes, make it'}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </CardContent></Card>;
}

function BeingMade({ pieces, loading, error, brandName, holdOn, onUndo, undoing }: {
  pieces: MakingPiece[]; loading: boolean; error: boolean; brandName: string; holdOn: boolean; onUndo: (jobId: string) => void; undoing: boolean;
}) {
  const [all, setAll] = useState(false);
  const shown = all ? pieces : pieces.slice(0, 4);
  return <section aria-labelledby="being-made" className="space-y-3">
    <div>
      <h2 id="being-made" className="text-xl font-semibold">Being made now</h2>
      <p className="mt-1 text-sm text-muted-foreground">Pieces for {brandName} that a maker has on the job board.</p>
    </div>
    {loading && <p role="status" className="text-sm text-muted-foreground">Checking the job board…</p>}
    {error && <p role="alert" className="text-sm text-destructive">The job board could not be read. Refresh to try again.</p>}
    {!loading && !error && !pieces.length && <p className="rounded-xl border border-dashed p-4 text-sm text-muted-foreground">Nothing is being made for {brandName} right now.</p>}
    <ul className="space-y-3">{shown.map((p) => {
      const first = p.steps[0]; const spend = p.steps.find((s) => s.spend?.est_cost)?.spend; const held = p.steps.some((s) => s.hold) && holdOn;
      const day = p.steps.find((s) => s.post_date)?.post_date ?? spend?.post_date ?? null;
      return <li key={p.id}><Card><CardContent className="space-y-2 p-4">
        <h3 className="break-words font-semibold">{p.title}</h3>
        <ul className="space-y-1 text-sm">{p.steps.map((s, i) => <li key={s.id} className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span>{p.steps.length > 1 ? `Step ${i + 1}: ` : ''}<strong>{makerName(s.to_agent)}</strong>, {jobStatusWord(s.status)}</span>
          <Link className="text-primary underline" to={`/agent-desk?task=${s.id}`}>Open the job</Link>
          {s.canCancel && <button type="button" className="text-muted-foreground underline" disabled={undoing} onClick={() => onUndo(s.id)}>Cancel it</button>}
        </li>)}</ul>
        <p className="text-sm text-muted-foreground">Sent {timeOf(first.created_at)}{day ? ` · posts ${formatSlotDate(day)}` : ''}</p>
        {spend?.est_cost && <p className="break-words text-sm text-muted-foreground">You approved: {spend.tool}. Cost: {spend.est_cost}</p>}
        <p className="text-sm text-muted-foreground">{whereLine(held, brandName)}</p>
      </CardContent></Card></li>;
    })}</ul>
    {pieces.length > 4 && <Button variant="outline" className="min-h-11 w-full" onClick={() => setAll((v) => !v)}>{all ? 'Show fewer' : `Show all ${pieces.length}`}</Button>}
    <p className="text-xs text-muted-foreground"><BookOpen className="mr-1 inline h-3.5 w-3.5" />The job is on the board the moment it is sent. The maker starts it at its next check-in.</p>
  </section>;
}
