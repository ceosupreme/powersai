import type { Prospect } from '@/hooks/useProspects';
import type { SalesPersonCounts } from '@/hooks/useSalesDesk';
import { hasInboundContact, parkedWithOwner, stageOf, todayPacific } from './leads';

export type SalesTask = {
  lead: Prospect;
  action: string;
  date: string | null;
  time: string | null;
  owner: boolean;
  overdue: boolean;
  due: boolean;
  priority: number;
};

export function openOpportunities(rows: Prospect[]) {
  return rows.filter(p => !p.won_confirmed_at && !['won', 'dead'].includes(p.status)
    && !p.do_not_contact && !p.opted_out_at);
}

/** One management task per open opportunity. This view never claims or contacts a lead. */
export function salesTasks(rows: Prospect[], now = new Date()): SalesTask[] {
  const tasks: SalesTask[] = [];
  const today = todayPacific(now);
  for (const lead of openOpportunities(rows)) {
    const stage = stageOf(lead.status);
    const missingPreview = !!lead.preview_by && !lead.preview_link;
    const owner = parkedWithOwner(lead) || missingPreview;
    const stamp = missingPreview ? lead.preview_promised_at : lead.next_try_at;
    const time = stamp && Number.isFinite(Date.parse(stamp)) ? stamp : null;
    const date = time ? todayPacific(new Date(time)) : lead.next_follow_up?.slice(0, 10) || null;
    const overdue = !!date && date < today;
    const due = !!date && !overdue && date === today && (!time || Date.parse(time) <= now.getTime());
    const inquiry = !lead.last_contacted_at && (hasInboundContact(lead) || lead.lead_type === 'hand_raise');
    const untouched = stage === 'new' && !inquiry && !lead.last_contacted_at && !lead.preview_link;
    // Cold inventory belongs in the assignment list, not in the follow-up queue.
    if (untouched && !date && !owner) continue;
    const action = lead.pending_close ? 'Confirm price and close'
      : parkedWithOwner(lead) ? 'Review rep handoff'
      : missingPreview ? 'Add the promised preview link'
      : lead.out_of_tries_at && time && Date.parse(time) > now.getTime() ? 'Paused until retry date'
      : lead.preview_link ? 'Review preview feedback'
      : lead.status === 'promoted' ? 'Check CRM next step'
      : stage === 'meeting' ? (lead.intro_call && !date ? 'Schedule the introduction' : 'Review meeting and next step')
      : inquiry ? 'Check inquiry and fit'
      : date ? 'Review scheduled follow-up' : 'Set a follow-up date';
    const priority = lead.pending_close ? 0 : overdue ? 1 : owner ? 2 : due ? 3
      : !date && inquiry ? 4 : !date ? 5 : 6;
    tasks.push({ lead, action, date, time, owner, overdue, due, priority });
  }
  return tasks.sort((a, b) => a.priority - b.priority ||
    (a.date ?? '').localeCompare(b.date ?? '') ||
    (a.time ? Date.parse(a.time) : 0) - (b.time ? Date.parse(b.time) : 0) ||
    a.lead.created_at.localeCompare(b.lead.created_at));
}

export function activityStart(day: string, period: 'today' | 'week' | 'month') {
  // Use date arithmetic on the Pacific calendar date, including across DST.
  const d = new Date(day + 'T12:00:00Z');
  const offset = period === 'today' ? 0 : period === 'month' ? 29 : (d.getUTCDay() + 6) % 7;
  d.setUTCDate(d.getUTCDate() - offset);
  return d.toISOString().slice(0, 10);
}

/** Preserve the terms recorded at handoff. Older handoffs have only a package ID. */
export function pendingEstimate(rows: Prospect[], prices: { id: string; setup?: number | null; monthly?: number | null }[]) {
  const amounts = { count: 0, unpriced: 0, quoted: 0, setup: 0, monthly: 0 };
  for (const lead of openOpportunities(rows)) {
    if (!lead.pending_close) continue;
    amounts.count++;
    const pkg = prices.find(v => v.id === lead.pending_close?.package_id);
    const q = lead.pending_close.quote as { setup?: unknown; monthly?: unknown } | undefined;
    const setup = typeof q?.setup === 'number' ? q.setup : pkg?.setup;
    const monthly = typeof q?.monthly === 'number' ? q.monthly : pkg?.monthly;
    if (setup == null || monthly == null || !Number.isFinite(setup)
      || !Number.isFinite(monthly) || setup < 0 || monthly < 0) {
      amounts.unpriced++;
      continue;
    }
    if (typeof q?.setup === 'number' && typeof q.monthly === 'number') amounts.quoted++;
    amounts.setup += setup;
    amounts.monthly += monthly;
  }
  return amounts;
}

export function repWorkload(rows: Prospect[], tasks: SalesTask[], activity: SalesPersonCounts[]) {
  const byUser = new Map(activity.map(row => [row.user_id, row]));
  const owners = new Set(byUser.keys());
  const active = openOpportunities(rows);
  for (const p of active) if (p.assigned_to) owners.add(p.assigned_to);
  return [...owners].map(id => ({
    id, activity: byUser.get(id),
    assigned: active.filter(p => p.assigned_to === id).length,
    overdue: tasks.filter(t => t.overdue && t.lead.assigned_to === id).length,
  }));
}
