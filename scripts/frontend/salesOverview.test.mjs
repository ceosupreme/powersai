import assert from 'node:assert/strict';
import { test } from 'node:test';
import { build } from 'esbuild';

const bundle = await build({
  entryPoints: ['src/lib/salesOverview.ts'], platform: 'node', format: 'esm',
  write: false, bundle: true,
});
const overview = await import('data:text/javascript;base64,' + Buffer.from(bundle.outputFiles[0].contents).toString('base64'));
const now = new Date('2026-12-28T18:00:00Z');
const prospect = (id, fields = {}) => ({
  id, created_at: '2026-12-03T14:00:00Z', source: 'manual', status: 'new', ...fields,
});
const ids = rows => overview.salesTasks(rows, now).map(t => t.lead.id);

test('unassigned meetings, promoted records and inquiries surface without crowding the list with cold leads', () => {
  assert.deepEqual(ids([
    prospect('cold'), prospect('manual', { status: 'meeting' }), prospect('crm', { status: 'promoted' }),
    prospect('web', { source: 'website' }), prospect('social', { lead_type: 'hand_raise' }),
  ]), ['web', 'social', 'manual', 'crm']);
});

test('do-not-contact and closed leads never appear in the open queue or estimates', () => {
  const rows = [{ do_not_contact: true }, { opted_out_at: '2026-12-10' }, { status: 'won' }, { status: 'dead' }, { won_confirmed_at: '2026-12-11' }]
    .map((fields, i) => prospect(i, { ...fields, pending_close: { package_id: 'a' } }));
  assert.deepEqual(ids(rows), []);
  assert.equal(overview.pendingEstimate(rows, []).count, 0);
});

test('precise Pacific timing supersedes date-only callbacks and respects the retry pause', () => {
  const tasks = overview.salesTasks([
    prospect('later', { next_follow_up: '2026-12-20', next_try_at: '2026-12-28T19:00:00Z' }),
    prospect('today', { next_follow_up: '2026-12-28' }),
    prospect('prior', { next_try_at: '2026-12-28T07:59:59Z' }),
    prospect('pause', { out_of_tries_at: '2026-12-01', next_try_at: '2027-01-30T19:00:00Z' }),
  ], now);
  assert.deepEqual(tasks.map(t => [t.lead.id, t.due, t.overdue]), [
    ['prior', false, true], ['today', true, false], ['later', false, false], ['pause', false, false],
  ]);
  assert.match(tasks[3].action, /Paused/);
});

test('one owner task per prospect, including overdue previews and handoffs', () => {
  const tasks = overview.salesTasks([
    prospect('preview', { preview_by: 'rep', preview_promised_at: '2026-12-24T19:00:00Z' }),
    prospect('handoff', { pay_level: 'rep_handed_over' }),
    prospect('pending', { pending_close: {}, pay_level: 'rep_alone', next_follow_up: '2026-12-31' }),
  ], now);
  assert.deepEqual(tasks.map(t => t.lead.id), ['pending', 'preview', 'handoff']);
  assert.ok(tasks.every(t => t.owner));
  assert.equal(tasks[1].overdue, true);
});

test('pending pipeline totals keep monthly and setup separate and exclude unknown prices', () => {
  const rows = ['a', 'b', 'c', 'd'].map(id => prospect(id, { pending_close: { package_id: id } }));
  assert.deepEqual(overview.pendingEstimate(rows, [
    { id: 'a', setup: 0, monthly: 300 }, { id: 'b', setup: 799, monthly: 0 }, { id: 'c', setup: null, monthly: 0 },
  ]), { count: 4, unpriced: 2, quoted: 0, monthly: 300, setup: 799 });
});

test('changing the catalog does not reprice a previously recorded quote', () => {
  const rows = [prospect('lead', { pending_close: { package_id: 'a', quote: { setup: 0, monthly: 300 } } })];
  assert.deepEqual(overview.pendingEstimate(rows, [{ id: 'a', setup: 100, monthly: 500 }]),
    { count: 1, unpriced: 0, quoted: 1, monthly: 300, setup: 0 });
});

test('a rep with assignments and no calls still appears alongside the credited rep', () => {
  const rows = [prospect('a', { assigned_to: 'r', next_follow_up: '2026-12-01' }), prospect('b')];
  const team = overview.repWorkload(rows, overview.salesTasks(rows, now), [{ user_id: 'second', dials: 4 }]);
  assert.deepEqual(team.map(t => [t.id, t.assigned, t.overdue, t.activity?.dials]), [['second', 0, 0, 4], ['r', 1, 1, undefined]]);
});

test('periods use inclusive calendar days and Monday week starts', () => {
  assert.equal(overview.activityStart('2026-12-27', 'week'), '2026-12-21');
  assert.equal(overview.activityStart('2026-12-28', 'week'), '2026-12-28');
  assert.equal(overview.activityStart('2026-12-28', 'today'), '2026-12-28');
  assert.equal(overview.activityStart('2027-01-01', 'month'), '2026-12-03');
});
