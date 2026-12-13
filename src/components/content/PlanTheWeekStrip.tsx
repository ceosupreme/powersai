import { useState } from 'react';
import { useDriveTicket } from '@/hooks/useBrandDrive';
import { formatSlotDate } from '@/hooks/useContentSlots';
import { useSaveWeekReview, useWeekReview, type Decision } from '@/hooks/useWeekReview';
import {
  blockedReason, finishedPicture, lastDecision, priorityPages, startCopy,
  type WeekCopy, type WeekIdea, type WeekSlot,
} from '@/lib/weekReview';

type Project = { id: string; name: string };
type Edit = { slot: WeekSlot; piece: string|null; copy: WeekCopy; step: number };
type Picture = NonNullable<ReturnType<typeof finishedPicture>>;
const neutral = 'rounded-md border px-3 py-2 text-sm min-h-11 hover:bg-muted disabled:opacity-50';
const primary = 'rounded-md bg-primary px-4 py-2 min-h-11 text-sm text-primary-foreground disabled:opacity-50';
const field = 'mt-1 w-full min-w-0 rounded-md border bg-background px-3 py-2 text-base';

export function PlanTheWeekStrip({ projects }: { projects: Project[] }) {
  const [expanded, setExpanded] = useState(false);
  const [brand, setBrand] = useState('');
  const pages = priorityPages.map(name => projects.find(p => p.name === name))
    .filter((p): p is Project => !!p);
  const current = pages.find(p => p.id === brand) ?? pages[0];
  if (!current) return null;
  return <section className="mb-4 min-w-0 rounded-xl border p-3">
    <button className="flex min-h-11 w-full items-center justify-between gap-2 text-left" type="button"
      aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
      <span className="font-semibold">Plan the week</span>
      <span className="text-sm text-primary">{expanded ? 'Close' : 'Review choices'}</span>
    </button>
    <p className="text-sm text-muted-foreground">Choose the posts you care about. The rest keep running.</p>
    {expanded && <Planner key={current.id} page={current} pages={pages} onPage={setBrand} />}
  </section>;
}

function Planner({page,pages,onPage}: {page: Project; pages: Project[]; onPage:(s:string)=>void}) {
  const query = useWeekReview(page.id);
  const write = useSaveWeekReview();
  const [date, setDate] = useState('');
  const [edit, setEdit] = useState<Edit|null>(null);
  const [notice, setNotice] = useState('');
  const slots = query.data?.slots ?? [];
  const slot = slots.find(s => s.post_date === date) ??
    slots.find(s => !blockedReason(s,Date.now()) && s.chosen_by !== 'owner' && s.options.length) ?? slots[0];
  const items = query.data?.items ?? [];
  const placements = query.data?.placements ?? [];
  const chosen = items.find(i => i.id === slot?.chosen_piece_id);
  const final = slot && finishedPicture(slot, chosen, placements);
  const lock = slot && blockedReason(slot, Date.now());
  const isProtected = slot?.history.some(h => h.protected || ['protected_booking','observed_booking'].includes(h.what));
  const pick = slot && [...slot.history].reverse().find(h => h.what === 'week_pick' && h.piece_id === slot.chosen_piece_id);
  const prior = items.find(i => i.id === pick?.prior_booking_piece_id);
  const booking = slot && placements.find(p =>
    (p.content_item_id === slot.chosen_piece_id || p.id === pick?.prior_booking_id) &&
    ['scheduled','accepted_schedule'].includes(p.status) && p.scheduled_for &&
    new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles'}).format(new Date(p.scheduled_for)) === slot.post_date);
  const linked = slot && [...slot.history].reverse().find(h =>
    h.what === 'available_fallback' || h.what === 'linked_existing_work');
  const busy = write.isPending;
  const begin = (s: WeekSlot, idea?: WeekIdea) => {
    write.reset(); setNotice(''); setDate(s.post_date);
    setEdit({slot:s, piece:idea?.piece_id ?? null, copy:startCopy(s,idea), step:1});
  };
  const save = (d: Decision) => {
    setNotice('');
    write.mutate(d, {onSuccess: () => {
      setEdit(null); setDate(d.slot.post_date);
      setNotice(d.action === 'draft' ? 'Draft saved. The current plan stays in place.' :
        d.action === 'approve' ? 'You approved this picture and caption. The publishing review still applies.' :
        'Your pick is saved for production. Any existing booking stays in place until a swap is verified.');
    }});
  };
  return <div className="mt-3 min-w-0 space-y-3 break-words">
    <label className="block text-sm font-medium">Facebook page
      <select value={page.id} className={field} disabled={busy || !!edit} onChange={e => onPage(e.target.value)}>
        {pages.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
      </select>
    </label>
    {query.isLoading ? <p role="status">Loading the week…</p> : query.isError ?
      <p role="alert">The week could not load. <button className={neutral} onClick={() => query.refetch()}>Try again</button></p> :
      !slot ? <p>No picture dates are available for this page.</p> : <>
      <nav aria-label="Post dates in Pacific time" className="flex flex-wrap gap-1">
        {slots.map(s => <button key={s.id} type="button" aria-pressed={s.id === slot.id}
          className={s.id === slot.id ? primary : neutral} disabled={busy || !!edit}
          onClick={() => {setDate(s.post_date); setNotice(''); write.reset();}}>
          {formatSlotDate(s.post_date)}{s.chosen_by === 'owner' ? ' ✓' : ''}
        </button>)}
      </nav>
      <p className="text-xs text-muted-foreground">Pacific time · Tomorrow’s choices close today at 10 AM.</p>
      {notice && <p role="status" className="rounded-md bg-muted p-3 text-sm">{notice}</p>}
      {write.error && <p role="alert" className="text-sm text-destructive">{write.error.message || 'Could not save this decision.'}
        {' '}<button type="button" className={neutral} onClick={() => {setEdit(null); write.reset(); query.refetch();}}>Reload the day</button></p>}
      {edit ? <Editor edit={edit} setEdit={setEdit} busy={busy} save={save} /> : <>
        {!booking && !slot.chosen_piece_id && linked?.title && <p className="text-sm">
          {linked.what === 'available_fallback' ? 'Backup available' : 'In production'} · {linked.title}
        </p>}
        {booking && <p className="text-sm">Booked on Facebook · {booking.content_item_id === chosen?.id ? chosen.title : prior?.title || 'Earlier picture'}</p>}
        {slot.chosen_by === 'owner' && <div className="rounded-md border p-3 text-sm">
          <strong>Your pick · {pick?.copy?.title ?? slot.chosen_title}</strong>
          {pick?.copy?.headline && <p>{pick.copy.headline}</p>}
          {pick?.copy?.caption && <p className="mt-2 whitespace-pre-wrap">{pick.copy.caption}</p>}
          {booking?.content_item_id !== slot.chosen_piece_id && <p className="mt-1 text-muted-foreground">Awaiting a verified booking for this pick.</p>}
        </div>}
        {final ? <Preview key={JSON.stringify([slot.id,final.version,final.caption,final.driveId,final.url])}
          picture={final} project={page.id} disabled={busy || !!isProtected || !!slot.exception}
          approve={() => save({slot,piece:final.id,action:'approve',copy:{version:final.version,caption:final.caption}})} /> :
          slot.chosen_piece_id && <p className="text-sm text-muted-foreground">A matching finished picture and caption are not yet available for review.</p>}
        {lock ? <p className="text-sm">{lock}</p> : <>
          <h4 className="text-sm font-semibold">{booking ? 'Request a replacement' : 'Choose a story'}</h4>
          {!slot.options.length && <p className="text-sm text-muted-foreground">No suggested stories yet. You can write your own.</p>}
          {slot.options.map(o => {
            const draft = lastDecision(slot,o.piece_id)?.what === 'week_draft';
            const copy = startCopy(slot,o);
            return <button type="button" key={o.piece_id} disabled={busy}
              onClick={() => begin(slot,o)} className="block w-full space-y-1 rounded-lg border p-3 text-left text-sm hover:bg-muted">
              <span className="block text-xs font-semibold text-primary">{draft ? 'Continue draft' :
                slot.chosen_piece_id === o.piece_id ? 'Your choice' : slot.recommended_piece_id === o.piece_id ? 'Recommended' : 'Review story'}</span>
              <span className="block font-medium">{copy.title}</span>
              {(copy.caption || o.why) && <span className="block whitespace-pre-wrap text-muted-foreground">{copy.caption || o.why}</span>}
            </button>;
          })}
          <button type="button" className={neutral} onClick={() => begin(slot)} disabled={busy}>
            {lastDecision(slot,null)?.what === 'week_draft' ? 'Resume my story' : 'Write my own story'}
          </button>
        </>}
        <div className="flex flex-wrap justify-between gap-2 border-t pt-3">
          <button type="button" className={neutral} disabled={busy || query.isFetching} onClick={() => query.refetch()}>Refresh</button>
          {slots.indexOf(slot) < slots.length-1 && <button type="button" className={neutral} disabled={busy}
            onClick={() => {setDate(slots[slots.indexOf(slot)+1]!.post_date); setNotice(''); write.reset();}}>Next day →</button>}
        </div>
      </>}
    </>}
  </div>;
}

function Editor({edit,setEdit,busy,save}: {edit:Edit;setEdit:(e:Edit|null)=>void;busy:boolean;save:(d:Decision)=>void}) {
  const {step,copy,slot,piece} = edit;
  const change = (key: keyof WeekCopy, value: string) => setEdit({...edit,copy:{...copy,[key]:value}});
  const valid = !!copy.title.trim();
  const send = (action:'draft'|'pick') => save({slot,piece,action,
    copy:Object.fromEntries(Object.entries(copy).filter(([k,v]) => k === 'headline' || v.trim())
      .map(([k,v]) => [k,v.trim()]))});
  return <fieldset disabled={busy} className="min-w-0 space-y-3 text-sm">
    <legend className="font-medium">{step} of 3 · {['Title and headline','Picture and caption','Review your pick'][step-1]}</legend>
    {step === 1 && <>
      <label className="block">Story title<input className={field} maxLength={300} value={copy.title}
        onChange={e => change('title',e.target.value)} /></label>
      <label className="block">Headline on the picture (leave blank for a clean photo)
        <textarea rows={2} maxLength={8000} className={field} value={copy.headline} onChange={e => change('headline',e.target.value)} /></label>
    </>}
    {step === 2 && <>
      <label className="block">What should the picture show?
        <textarea rows={4} maxLength={8000} className={field} value={copy.visual} onChange={e => change('visual',e.target.value)} /></label>
      <label className="block">Facebook caption
        <textarea rows={5} maxLength={8000} className={field} value={copy.caption} onChange={e => change('caption',e.target.value)} /></label>
    </>}
    {step === 3 && <div className="space-y-2 rounded-md bg-muted p-3">
      <strong>{copy.title}</strong>
      <p className="whitespace-pre-wrap">{copy.caption.trim() || 'The maker will write the caption.'}</p>
      <div className="space-y-2 rounded-md border bg-background p-3">
        <p className="font-semibold">{copy.headline.trim() || 'Clean photo'}</p>
        <p>{copy.visual.trim() || 'The maker will choose a scene.'}</p>
      </div>
      <p>These are your instructions. The finished picture appears here once it’s ready.</p>
    </div>}
    <div className="flex flex-wrap gap-2">
      <button type="button" className={neutral} onClick={() => setEdit(step === 1 ? null : {...edit,step:step-1})}>{step === 1 ? 'Cancel' : 'Back'}</button>
      <button type="button" className={neutral} disabled={!valid} onClick={() => send('draft')}>Save draft</button>
      <button type="button" className={primary} disabled={!valid} onClick={() => step === 3 ? send('pick') : setEdit({...edit,step:step+1})}>
        {step === 3 ? 'Use this post' : 'Continue'}
      </button>
    </div>
  </fieldset>;
}

function Preview({picture,project,disabled,approve}: {picture:Picture;project:string;disabled:boolean;approve:()=>void}) {
  const ticket = useDriveTicket(picture.driveId ?? '', 'media', !!picture.driveId, project);
  const src = picture.driveId ? ticket.data?.url : picture.url;
  const [loaded, setLoaded] = useState('');
  const [failed, setFailed] = useState(false);
  return <section className="space-y-2 rounded-lg border p-3 text-sm">
    <h4 className="font-semibold">Finished picture · {picture.title}</h4>
    <p className="whitespace-pre-wrap">{picture.caption}</p>
    {failed || ticket.isError ? <p role="alert">Picture unavailable. Refresh before approving.</p> :
      src ? <img src={src} alt={picture.title} referrerPolicy="no-referrer" className="max-h-[65vh] w-full object-contain"
        onLoad={() => setLoaded(src)} onError={() => setFailed(true)} /> : <p>Loading picture…</p>}
    {picture.approved ? <p>Approved by you for this version.</p> :
      <button type="button" className={primary} onClick={approve}
        disabled={disabled || failed || !!ticket.isError || !src || loaded !== src}>Approve this picture and caption</button>}
  </section>;
}
