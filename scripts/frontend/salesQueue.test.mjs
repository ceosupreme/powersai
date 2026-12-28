import assert from 'node:assert/strict';
import { test } from 'node:test';
import { build } from 'esbuild';

const { outputFiles } = await build({
  entryPoints: ['src/lib/salesQueue.ts'], bundle: true, write: false, platform: 'node', format: 'esm',
});
const { salesQueue, firstStep } = await import('data:text/javascript;base64,' + Buffer.from(outputFiles[0].contents).toString('base64'));
const config = { mailing_address: '', cadence: { quiet_start: '21:00', quiet_end: '08:00' } };
const lead = (id, extra = {}) => ({
  id, status: 'new', source: 'manual', business_name: id, phone: '8585550100',
  created_at: '2026-12-02T21:00:00Z', ...extra,
});
const options = {
  now: new Date('2026-12-03T20:00:00Z'), me: 'me', skipped: new Set(['skip']),
  unavailable: new Set(['taken']), wrongPhones: [{ prospect_id: 'bad', value: '+1 (858) 555-0100' }],
};

test('a blocked inbound inquiry never stalls the next actionable lead', () => {
  const rows = [lead('phone'), lead('inbound', { source: 'website', phone: null, email: 'test@example.org' })];
  const { ready, paused } = salesQueue(rows, config, options);
  assert.deepEqual(ready.map(item => item.lead.id), ['phone']);
  assert.equal(paused.length, 1);
  assert.match(paused[0].why, /mailing address/);
  const enabled = salesQueue(rows, { ...config, mailing_address: 'On file' }, options);
  assert.deepEqual(enabled.ready.map(item => [item.lead.id, item.channel]), [['inbound', 'email'], ['phone', 'call']]);
});

test('terminal, opted-out, held, skipped, parked and future leads stay out of both lists', () => {
  const rows = [lead('skip'), lead('taken'), lead('held', { working_by: 'them', working_until: '2026-12-03T20:25:00Z' }),
    lead('no', { do_not_contact: true }), lead('unsub', { opted_out_at: '2026-11-01' }), lead('won', { status: 'won' }),
    lead('lost', { status: 'dead' }), lead('parked', { pending_close: {} }), lead('preview', { preview_by: 'me' }),
    lead('later', { next_follow_up: '2026-12-04' }), lead('resting', { out_of_tries_at: '2026-12-01', next_try_at: '2027-01-31T18:00:00Z' })];
  assert.deepEqual(salesQueue(rows, config, options), { ready: [], paused: [] });
});

test('wrong phones, invalid phones and quiet hours do not become call targets', () => {
  const rows = [lead('bad', { email: 'test@example.org' }), lead('short', { phone: '911' }), lead('east', { time_zone: 'Asia/Tokyo' })];
  const { ready, paused } = salesQueue(rows, config, options);
  assert.equal(ready.length, 0);
  assert.equal(paused.length, 3);
  assert.match(paused[0].why, /wrong/);
  assert.match(paused[2].why, /calling hours/);
  const result = salesQueue(rows, { ...config, mailing_address: 'On file' }, options);
  assert.deepEqual(result.ready.map(item => item.channel), ['email']);
});

test('shared pool retains due callbacks and assigned leads in HQ priority order', () => {
  const rows = [lead('shared'), lead('own', { assigned_to: 'me' }), lead('other', { assigned_to: 'team', next_follow_up: '2026-12-02' })];
  assert.deepEqual(salesQueue(rows, config, options).ready.map(item => item.lead.id), ['other', 'own', 'shared']);
  assert.match(firstStep(rows[2]), /last note/);
  assert.match(firstStep(lead('post', { source: 'social', lead_type: 'hand_raise' })), /original post/);
  assert.match(firstStep(lead('form', { source: 'website' })), /vendor/);
});
