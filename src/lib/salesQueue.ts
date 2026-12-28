import { contactGate, hasInboundContact, todayPacific, topLeads, type LeadLike, type SalesSettings, type TopLeadReason } from './leads';

type SalesLead = LeadLike & { phone?: string | null; email?: string | null };
type QueueOptions = {
  now: Date;
  me: string;
  skipped: ReadonlySet<string>;
  unavailable: ReadonlySet<string>;
  wrongPhones: ReadonlyArray<{ prospect_id: string; value: string }>;
};

export function usableNumber(phone?: string | null) {
  const count = phone?.replace(/\D/g, '').length ?? 0;
  return count >= 7 && count <= 15;
}

/** Preserve HQ's ranking and shared lead pool. Never hold a lead with no usable channel. */
export function salesQueue<T extends SalesLead>(leads: T[], settings: SalesSettings, opts: QueueOptions) {
  const { now, me, skipped, unavailable, wrongPhones } = opts;
  const ready: { lead: T; reason: TopLeadReason; channel: 'call' | 'email' }[] = [];
  const paused: { lead: T; why: string }[] = [];
  const ranked = topLeads(leads, todayPacific(now), { me, now, limit: leads.length });
  for (const { lead, reason } of ranked) {
    if (skipped.has(lead.id) || unavailable.has(lead.id) || lead.opted_out_at) continue;
    const number = lead.phone?.replace(/\D/g, '').slice(-10);
    const wrong = !!number && wrongPhones.some(row =>
      row.prospect_id === lead.id && row.value.replace(/\D/g, '').endsWith(number)
    );
    let callBlock: string | null;
    try {
      callBlock = !usableNumber(lead.phone) ? 'Needs a valid number.' :
        wrong ? 'Phone marked wrong.' : contactGate(lead, 'call', settings, now);
    } catch {
      paused.push({ lead, why: 'Check the time zone before contacting.' });
      continue;
    }
    // SMS needs a usable phone and has additional consent checks in SalesContactActions.
    if (!callBlock) {
      ready.push({ lead, reason, channel: 'call' });
    } else if (!contactGate(lead, 'email', settings, now)) {
      ready.push({ lead, reason, channel: 'email' });
    } else {
      const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email ?? '');
      const phoneReason = callBlock.startsWith('Quiet hours') ? 'Outside calling hours.' : callBlock;
      paused.push({ lead, why: phoneReason + (email ? ' HQ needs a mailing address to enable email.' : ' No valid email.') });
    }
  }
  return { ready, paused };
}

export function firstStep(lead: LeadLike): string {
  if (lead.preview_link) return 'Open the preview first. Ask what they would change, then walk through one customer inquiry.';
  if (lead.next_try_at || lead.next_follow_up) return 'Read the last note. Remind them what you agreed to revisit and ask if the timing still works.';
  if (hasInboundContact(lead)) return 'Read the original request. Check they want our help before replying. A vendor pitching us is not a buyer.';
  if (lead.source === 'social') return 'Check the original post. Ask whether they still need help. Do not say they contacted us directly.';
  if (lead.lead_type === 'no_website') return 'Check their current listing and one real review. Verify they still need a site before offering a free preview.';
  if (lead.lead_type === 'weak_website') return 'Try to contact them through their site on your phone. Note one specific obstacle you can show them.';
  if (lead.lead_type === 'bar_restaurant') return 'Avoid service hours. Ask the manager which night needs more bookings and who approves marketing spend.';
  return 'Confirm who handles new customers. Ask what happens when a call comes in while the team is busy.';
}
