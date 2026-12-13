// Run with node --test scripts/brandPulseSchedule.test.mjs on Node 22.18+.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { scheduledPieces } from '../src/lib/brandPulseSchedule.ts';

const now = Date.parse('2026-12-13T16:00:00Z');
const at = '2026-12-13T17:00:00Z';
const item = { id: 'game', title: 'Controller', stage: 'scheduled', scheduled_at: at, published_at: null };
const booking = {
  id: 'book', content_item_id: item.id, channel: 'facebook', account_label: 'Gaming',
  status: 'scheduled', scheduled_for: at, live_url: null,
};
const upcoming = (placements, items = [item]) => scheduledPieces(placements, items, now);

test('a requested time or review is not a booking, even on a scheduled parent', () => {
  for (const status of ['planned', 'needs_review', 'withdrawn', 'published', 'failed']) {
    assert.deepEqual(upcoming([{ ...booking, status }]), []);
  }
  assert.deepEqual(upcoming([{ ...booking, scheduled_for: null }]), []);
});

test('one planned row and one booking show the booking once without dropping a second account', () => {
  const planned = { ...booking, status: 'planned', id: 'target' };
  const booked = { ...booking, account_label: 'Gaming (Content360)' };
  const other = { ...booking, id: 'second', account_label: 'Other page' };
  assert.deepEqual(upcoming([planned, booked, booked, other]).map(row => row.where),
    ['Gaming (Content360)', 'Other page']);
});

test('posted, past and invalid bookings disappear without reviving the item date', () => {
  for (const change of [
    { live_url: 'https://example.org/post' }, { receipt: { posted_no_link_at: at } },
    { scheduled_for: '2026-12-13T07:59:59-08:00' }, { scheduled_for: 'invalid' },
  ]) assert.deepEqual(upcoming([{ ...booking, ...change }]), []);
});

test('legacy item-only fallback requires explicit scheduled stage', () => {
  assert.equal(upcoming([])[0].key, 'it-game');
  assert.deepEqual(upcoming([], [{ ...item, stage: 'ready' }]), []);
  assert.deepEqual(upcoming([], [{ ...item, published_at: at }]), []);
});

test('compare instants across zones, discard drafts before limiting to five', () => {
  const rows = Array.from({ length: 6 }, (_, n) => ({
    ...booking, id: String(n), scheduled_for: `2026-12-13T17:0${n}:00Z`,
  }));
  rows.push({ ...booking, id: 'local', scheduled_for: '2026-12-13T08:30:00-08:00' });
  rows.push({ ...booking, id: 'draft', status: 'planned', scheduled_for: '2026-12-13T16:05:00Z' });
  assert.deepEqual(upcoming(rows).map(row => row.key), ['pl-local', 'pl-0', 'pl-1', 'pl-2', 'pl-3']);
});
