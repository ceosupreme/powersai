/**
 * Rules for the Create content screen: which kind a saved idea is, what is ready to make,
 * who may send it to a maker, and which post day to suggest. The database repeats the kind,
 * cost and day rules (hq_piece_kind, hq_make_piece) and is the authority; this file only
 * decides what the screen shows.
 */
export type CreateKind = 'long' | 'short' | 'picture' | 'carousel' | 'blog' | 'product';

export const CREATE_KINDS: { key: CreateKind; label: string; hint: string }[] = [
  { key: 'long', label: 'Long video', hint: 'A full YouTube video' },
  { key: 'short', label: 'Short or Reel', hint: 'Vertical video under a minute' },
  { key: 'picture', label: 'Picture post', hint: 'One image with a caption' },
  { key: 'carousel', label: 'Carousel', hint: 'Swipe-through slides' },
  { key: 'blog', label: 'Blog article', hint: 'A written article' },
  { key: 'product', label: 'Product', hint: 'Book, printable, course or guide' },
];

export const KIND_WORD: Record<CreateKind, string> = {
  long: 'long video', short: 'Short or Reel', picture: 'picture post', carousel: 'carousel', blog: 'blog article', product: 'product',
};

/** The slot kind HQ uses for each Create kind. */
export const KIND_SLOT: Partial<Record<CreateKind, string>> = {
  long: 'youtube', short: 'video', picture: 'image', carousel: 'carousel', blog: 'blog',
};

/** The format a new idea of this kind is saved with. */
export const KIND_NEW_FORMAT: Partial<Record<CreateKind, string>> = {
  long: 'long_form', short: 'reel', picture: 'post', carousel: 'carousel', blog: 'article',
};

export interface ReadyIdea {
  id: string;
  title: string;
  hook: string | null;
  format: string | null;
  purpose_type: string | null;
  idea_score: number | null;
  due_date: string | null;
  tool: string | null;
  est_cost: string | null;
  maker: string | null;
  outline: string[];
  thumbnails: string[];
}

export interface SlotHint { why: string | null; post_date: string; recommended: boolean }

export interface DaySlot {
  kind: string; post_date: string; state: string; chosen_by: string | null; chosen_piece_id: string | null;
}

const text = (v: unknown) => (typeof v === 'string' ? v.trim() : '');

/** Mirrors hq_piece_kind. Daily posts belong to the agents' standing jobs and have no tile. */
export function kindOfIdea(i: { format?: string | null; purpose_type?: string | null; outline?: unknown[] | null }): CreateKind | null {
  if (i.purpose_type === 'daily_post') return null;
  const f = i.format ?? '';
  if (f === 'long_form' || (f === 'video' && (i.outline?.length ?? 0) > 0)) return 'long';
  if (['reel', 'short', 'video', 'youtube_short', 'tiktok'].includes(f)) return 'short';
  if (f === 'carousel') return 'carousel';
  if (['post', 'image', 'pin', 'graphic', 'photo'].includes(f)) return 'picture';
  if (['article', 'blog'].includes(f)) return 'blog';
  return null;
}

/** A long video cannot be made until its idea names both the tool and the cost. */
export function needsCostFirst(i: Pick<ReadyIdea, 'tool' | 'est_cost'>, kind: CreateKind): boolean {
  return kind === 'long' && (!text(i.tool) || !text(i.est_cost));
}

/** Every long video goes through the confirm screen, whatever its cost wording says. */
export function alwaysConfirm(kind: CreateKind): boolean {
  return kind === 'long';
}

/** Anyone but the owner asks him first for a long video or any piece with a saved cost. */
export function goesToOwner(kind: CreateKind, estCost: string | null | undefined, isOwner: boolean): boolean {
  return !isOwner && (kind === 'long' || !!text(estCost));
}

/** Planner-recommended ideas for an upcoming day first (soonest day, recommended before alternatives), then by idea score. */
export function rankReady(ideas: ReadyIdea[], hints: Map<string, SlotHint>): ReadyIdea[] {
  const score = (i: ReadyIdea) => (i.idea_score == null ? -1 : Number(i.idea_score));
  return [...ideas].sort((a, b) => {
    const ha = hints.get(a.id); const hb = hints.get(b.id);
    if (!!ha !== !!hb) return ha ? -1 : 1;
    if (ha && hb) {
      if (ha.post_date !== hb.post_date) return ha.post_date < hb.post_date ? -1 : 1;
      if (ha.recommended !== hb.recommended) return ha.recommended ? -1 : 1;
    }
    return score(b) - score(a) || a.title.localeCompare(b.title);
  });
}

function addDays(iso: string, days: number): string {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}
function weekday(iso: string): number {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

/**
 * The day shown on the card. It is only a suggestion: the owner can change it to any day from today on.
 * Order: the day the planner recommended this idea for, the idea's own planned day, the brand's next
 * free day of that kind, then next Saturday for a long video or tomorrow for anything else.
 */
export function suggestDay(kind: CreateKind, idea: Pick<ReadyIdea, 'id' | 'due_date'>, hint: SlotHint | undefined, slots: DaySlot[], today: string): string {
  if (hint && hint.post_date >= today) return hint.post_date;
  if (idea.due_date && idea.due_date >= today) return idea.due_date;
  const slotKind = KIND_SLOT[kind];
  const free = slots
    .filter((s) => s.kind === slotKind && s.state === 'open' && s.post_date > today && (s.chosen_by == null || s.chosen_by === 'owner' || s.chosen_piece_id === idea.id))
    .map((s) => s.post_date).sort()[0];
  if (free) return free;
  if (kind !== 'long') return addDays(today, 1);
  let d = addDays(today, 1);
  while (weekday(d) !== 6) d = addDays(d, 1);
  return d;
}

export function makerName(agent: string | null | undefined): string {
  const a = text(agent).toLowerCase();
  if (!a) return 'The maker';
  if (a === 'chatgpt') return 'ChatGPT';
  return a.charAt(0).toUpperCase() + a.slice(1);
}

export function jobStatusWord(status: string): string {
  if (status === 'new') return 'not started yet';
  if (status === 'needs_owner') return 'needs your answer';
  return 'working on it';
}
