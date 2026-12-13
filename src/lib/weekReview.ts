// Plan the week keeps requested work separate from the actual scheduler receipt.
export type WeekCopy = { title: string; headline: string; visual: string; caption: string };
export type WeekIdea = Partial<WeekCopy> & { piece_id: string; title: string; source?: string; why?: string };
export type WeekEvent = {
  what: string; title?: string; piece_id?: string | null; prior_booking_id?: string; prior_booking_piece_id?: string; protected?: boolean;
  copy?: Partial<WeekCopy> & { version?: string };
};
export type WeekSlot = {
  id: string; project_id: string; post_date: string; updated_at: string;
  chosen_piece_id: string | null; recommended_piece_id: string | null;
  chosen_title?: string; chosen_by?: string | null; lock_at: string; locked_at?: string;
  state: string; kind: string; slot_no: number; job_status?: string; exception?: string;
  options: WeekIdea[]; history: WeekEvent[];
};
export type WeekItem = {
  id: string; title: string; updated_at: string; due_date?: string; stage: string;
  brief?: { daily_post?: { post_status?: string; media?: {kind?: string; url?: string; drive_file_id?: string}[] } };
};
export type WeekPlacement = {
  id: string; content_item_id: string; status: string; scheduled_for?: string;
  live_url?: string; receipt?: { caption?: string; posted_no_link_at?: string };
};
export const priorityPages = [
  'Jenna Banks', 'Divine Duality', 'Coastal Beauties', 'Supreme Wellness', 'Supreme Team Media',
  'So San Diego', 'Supreme Survival', 'Big Paws Club', 'Sun Run Travel', 'Yes Please Kitchen',
];

export function dailySlots(slots: WeekSlot[]) {
  const indexed = new Map<string, WeekSlot>();
  for (const s of slots) {
    if (s.slot_no !== 1 || !['image','text'].includes(s.kind) || s.state === 'cancelled') continue;
    const old = indexed.get(s.post_date);
    if (!old || (old.state === 'exception' && s.state !== 'exception') ||
        (s.kind === 'image' && s.state !== 'exception' && old.kind === 'text')) indexed.set(s.post_date, s);
  }
  return [...indexed.values()].sort((a,b) => a.post_date.localeCompare(b.post_date));
}
export function lastDecision(s: WeekSlot, id: string | null) {
  for (const h of [...s.history].reverse()) {
    if (h.what !== 'week_pick' && h.what !== 'week_draft') continue;
    if ((h.piece_id ?? null) === id) return h;
    if (id === null && h.what === 'week_pick' &&
        s.options?.some(o => o.source === 'owner' && o.piece_id === h.piece_id)) return undefined;
  }
  return undefined;
}
export function startCopy(s: WeekSlot, idea?: WeekIdea): WeekCopy {
  const edit = lastDecision(s, idea?.piece_id ?? null)?.copy;
  return { title: edit?.title ?? idea?.title ?? '', headline: edit?.headline ?? idea?.headline ?? '',
    visual: edit?.visual ?? idea?.visual ?? '', caption: edit?.caption ?? idea?.caption ?? '' };
}
export function blockedReason(s: WeekSlot, now: number) {
  if (s.state === 'job_sent' && !s.chosen_piece_id && s.history.some(h => h.what === 'linked_existing_work')) return 'Production assigned.';
  if (s.history.some(h => h.protected || ['protected_booking','observed_booking'].includes(h.what)))
    return 'Protected booking. This picture stays in place.';
  if (s.exception || !['open','job_sent'].includes(s.state)) return s.exception || 'This date is unavailable.';
  if (!(Date.parse(s.lock_at) > now)) return 'Choices closed. Production continues.';
  if ((s.state === 'open' && s.locked_at) || ['new','active','claimed','needs_owner'].includes(s.job_status ?? ''))
    return 'Work is already underway.';
  return '';
}
export function finishedPicture(slot: WeekSlot, item: WeekItem | undefined, rows: WeekPlacement[]) {
  if (!item || slot.chosen_piece_id !== item.id) return null;
  const fb = rows.filter(p => p.content_item_id === item.id && p.status !== 'withdrawn');
  const post = item.brief?.daily_post;
  if (fb.length !== 1 || !Array.isArray(post?.media) || post.media.length !== 1 || post.media[0]?.kind !== 'image') return null;
  const p = fb[0]!;
  const photo = post.media[0];
  const caption = p.receipt?.caption;
  if (!caption?.trim() || !item.updated_at || p.live_url || p.receipt?.posted_no_link_at ||
      !['planned','scheduled','accepted_schedule'].includes(p.status) ||
      !['ready','scheduled'].includes(item.stage) || !['ready','scheduled'].includes(post.post_status ?? '')) return null;
  if (!p.scheduled_for && p.status !== 'planned') return null;
  const date = p.scheduled_for ? new Intl.DateTimeFormat('en-CA', {timeZone:'America/Los_Angeles'})
    .format(new Date(p.scheduled_for)) : item.due_date;
  if (date !== slot.post_date) return null;
  const driveId = /^[a-zA-Z0-9_-]{10,}$/.test(photo.drive_file_id ?? '') ? photo.drive_file_id : undefined;
  const url = /^https:\/\/[^/\s]+\/[^\s]+$/.test(photo.url ?? '') ? photo.url : undefined;
  if (!driveId && !url) return null;
  const latest = [...slot.history].reverse().find(e => ['week_approve','week_pick'].includes(e.what));
  const approved = latest?.what === 'week_approve' && latest.piece_id === item.id &&
    latest.copy?.version === item.updated_at && latest.copy.caption === caption;
  return {driveId, url, caption, version:item.updated_at, title:item.title, id:item.id, booked:p.status !== 'planned', approved};
}
