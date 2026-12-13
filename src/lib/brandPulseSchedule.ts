type Placement = {
  id: string;
  content_item_id: string | null;
  status: string;
  scheduled_for: string | null;
  live_url: string | null;
  receipt?: { posted_no_link_at?: string | null } | null;
  account_label?: string | null;
  channel?: string | null;
};

type Item = {
  id: string;
  stage: string;
  title: string | null;
  scheduled_at: string | null;
  published_at: string | null;
};

type Booking = { key: string; at: string; title: string; where: string | null };

/** Once a piece has destinations, only those rows can confirm its bookings.
 * Retain legacy item-only bookings, but never infer a booking from a target date. */
export function scheduledPieces(placements: Placement[], items: Item[], now = Date.now()): Booking[] {
  const titles = new Map(items.map((item) => [item.id, item.title]));
  const placed = new Set(placements.map((placement) => placement.content_item_id));
  const booked = new Map<string, Booking>();
  for (const p of placements) {
    if (p.status !== 'scheduled' || p.live_url || p.receipt?.posted_no_link_at) continue;
    if (!p.scheduled_for || !(Date.parse(p.scheduled_for) >= now)) continue;
    const key = `pl-${p.id}`;
    booked.set(key, {
      key, at: p.scheduled_for,
      title: (p.content_item_id && titles.get(p.content_item_id)) || 'Scheduled post',
      where: p.account_label || p.channel || null,
    });
  }
  for (const item of items) {
    if (placed.has(item.id) || item.stage !== 'scheduled' || item.published_at) continue;
    if (!item.scheduled_at || !(Date.parse(item.scheduled_at) >= now)) continue;
    const key = `it-${item.id}`;
    booked.set(key, { key, at: item.scheduled_at, title: item.title || 'Scheduled post', where: null });
  }
  return [...booked.values()].sort((a, b) => Date.parse(a.at) - Date.parse(b.at) || a.key.localeCompare(b.key)).slice(0, 5);
}
