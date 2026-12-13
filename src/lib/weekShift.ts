export type WeekDay = {
  date: string;
  /** null means the scheduler confirmed a vacancy. */
  itemId: string | null;
  /** Protect a date-specific post, an owner choice or a locked day. */
  fixed: boolean;
  /** Last permissible Pacific date, inclusive. */
  expires?: string | null;
  uncertain?: boolean;
};

type ShiftPlan = {
  ok: boolean;
  moves: { itemId: string; from: string; to: string }[];
  reason?: string;
};

const fail = (reason: string): ShiftPlan => ({ ok: false, moves: [], reason });

function validDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(value + 'T00:00:00Z');
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function validId(value: unknown): value is string {
  return typeof value === 'string' && value.length > 0 && value === value.trim();
}

/**
 * Plan one account's future picture slots. Include all eligible days, with
 * uncertain=true for any unreconciled day. A missing date is never a vacancy.
 * Moves describe displaced posts in reading order. The replacement is separate.
 * This function neither writes bookings nor grants permission to do so.
 */
export function planWeekShift(
  days: WeekDay[],
  target: string,
  replacementId: string,
  today = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Los_Angeles' }).format(new Date()),
): ShiftPlan {
  if (!Array.isArray(days) || !validDate(today) || !validDate(target) || !validId(replacementId)) {
    return fail('Check the date and the replacement post.');
  }
  const dates = new Set<string>();
  const ids = new Set<string>();
  for (const day of days) {
    if (!day || !validDate(day.date) || day.date <= today || typeof day.fixed !== 'boolean') {
      return fail('Use verified future dates only.');
    }
    if (day.uncertain !== undefined && day.uncertain !== false) {
      return fail('Confirm the scheduler for ' + day.date + ' first.');
    }
    if (dates.has(day.date)) return fail('Two slots claim the same date.');
    dates.add(day.date);
    if (day.itemId !== null) {
      if (!validId(day.itemId)) return fail('Check the post on ' + day.date + '.');
      if (ids.has(day.itemId)) return fail('A post appears more than once.');
      ids.add(day.itemId);
    }
    if (day.expires != null && (!validDate(day.expires) || day.expires < day.date || !day.itemId)) {
      return fail('Check the deadline on ' + day.date + '.');
    }
  }

  const ordered = [...days].sort((a, b) => a.date.localeCompare(b.date));
  const start = ordered.findIndex(day => day.date === target);
  if (start < 0) return fail('The requested date is missing.');
  let prior = ordered[start]!;
  if (prior.itemId === replacementId) return { ok: true, moves: [] };
  if (prior.fixed) return fail('This date is protected.');
  if (ids.has(replacementId)) return fail('The replacement is already on another date.');

  const moves: ShiftPlan['moves'] = [];
  for (let i = start + 1; i < ordered.length; i++) {
    const next = ordered[i]!;
    if (!prior.itemId) break;
    const previous = ordered[i-1]!;
    if (Date.parse(next.date) - Date.parse(previous.date) !== 86_400_000) {
      return fail('One or more dates have not been checked.');
    }
    if (next.fixed) continue;
    if (prior.expires && next.date > prior.expires) {
      return fail('Moving the post from ' + prior.date + ' would miss its deadline.');
    }
    moves.push({ itemId: prior.itemId, from: prior.date, to: next.date });
    prior = next;
  }
  return prior.itemId ? fail('No confirmed opening for every displaced post.') : { ok: true, moves };
}
