// node --test scripts/weekShift.test.mjs (Node 22.18+)
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { planWeekShift } from '../src/lib/weekShift.ts';

const date = n => '2026-12-' + n;
const day = (n, itemId, more = {}) => ({ date: date(n), itemId, fixed: false, ...more });
const plan = (days, id = 'replacement', n = 14) => planWeekShift(days, date(n), id, date(13));
const none = { ok: true, moves: [] };
function blocked(result) {
  assert.equal(result.ok, false);
  assert.deepEqual(result.moves, []);
  assert.ok(result.reason);
}

test('moves evergreen posts in order, skips protected dates and stops at the first vacancy', () => {
  const days = Object.freeze([
    day(19, 'later'), day(16, 'fixed', { fixed: true }), day(15, 'a'),
    day(17, 'b'), day(14, 'earlier'), day(18, null),
  ].map(d => Object.freeze(d)));
  assert.deepEqual(plan(days, 'replacement', 15), {
    ok: true,
    moves: [
      { itemId: 'a', from: date(15), to: date(17) },
      { itemId: 'b', from: date(17), to: date(18) },
    ],
  });
  assert.equal(days[0].itemId, 'later');
});

test('a verified vacancy at the target leaves other dates untouched', () => {
  assert.deepEqual(plan([day(14, null), day(15, 'later')]), none);
});

test('replaying a replacement already on the target does nothing', () => {
  assert.deepEqual(plan([day(14, 'replacement', { fixed: true }), day(15, 'a')]), none);
});

test('does not repurpose a protected day or treat it as a vacancy', () => {
  blocked(plan([day(14, 'owner', { fixed: true }), day(15, null)]));
  blocked(plan([day(14, 'a'), day(15, null, { fixed: true })]));
});

test('a later collision or a full calendar cancels the whole proposal', () => {
  blocked(plan([day(14, 'a'), day(15, 'b'), day(16, 'replacement'), day(17, null)]));
  blocked(plan([day(14, 'a'), day(15, 'b'), day(16, 'c')]));
  blocked(plan([day(14, 'a'), day(16, 'b')]));
});

test('a missing day, duplicate date or duplicate booking cannot imply an opening', () => {
  blocked(plan([day(15, null)]));
  blocked(plan([day(14, 'a'), day(14, null)]));
  blocked(plan([day(14, 'a'), day(15, 'a'), day(16, null)]));
});

test('an unverified empty slot or incomplete inventory fails closed', () => {
  for (const slot of [
    day(15, null, { uncertain: true }), day(15, undefined), day(15, '  '),
    day(15, null, { fixed: undefined }), day(15, null, { expires: date(17) }),
  ]) blocked(plan([day(14, 'a'), slot, day(16, null)]));
  blocked(plan([day(14, null)], ''));
});

test('deadlines include the last valid day and apply throughout the chain', () => {
  assert.equal(plan([day(14, 'a', { expires: date(15) }), day(15, null)]).ok, true);
  blocked(plan([day(14, 'a'), day(15, 'b', { expires: date(15) }), day(16, null)]));
  blocked(plan([day(14, 'a', { expires: date(15) }), day(15, 'event', { fixed: true }), day(16, null)]));
});

test('rejects malformed calendar dates, today and previous dates', () => {
  for (const invalid of ['2026-02-29', '2026-12-32', '12-15-2026', date(12), date(13)]) {
    blocked(planWeekShift([{ date: invalid, itemId: null, fixed: false }], invalid, 'x', date(13)));
  }
});

test('the three-argument entry point supports a new year boundary', () => {
  const days = [
    { date: '2099-12-31', itemId: 'a', fixed: false },
    { date: '2100-01-01', itemId: null, fixed: false },
  ];
  assert.deepEqual(planWeekShift(days, '2099-12-31', 'replacement').moves,
    [{ itemId: 'a', from: '2099-12-31', to: '2100-01-01' }]);
});

test('a missing date before a vacancy needs a calendar check', () => {
  blocked(plan([day(14, 'a'), day(16, null)]));
  blocked(plan([day(14, 'a'), day(15, 'b', {fixed:true}), day(17, null)]));
});
