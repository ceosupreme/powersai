// Usage: node scripts/preview-week-shift.mjs < verified-facebook-calendar.json
// One account per input. A vacancy is an explicit null from the verified calendar.
// The output is an ordered rehearsal. No account access or remote writes.
import { readFileSync } from 'node:fs';
import { planWeekShift } from '../src/lib/weekShift.ts';
const { account, verified, days, target, replacementId } = JSON.parse(readFileSync(0, 'utf8'));
if (typeof account !== 'string' || !account.trim() || verified !== true) {
  throw new Error('Verify one account and its scheduled pictures first.');
}
const result = planWeekShift(days, target, replacementId);
if (!result.ok) process.exitCode = 1;
console.log(JSON.stringify({
  account, target, replacementId, ...result,
  schedulerOrder: [...result.moves].reverse(),
  restoreOrder: result.moves.map(m => ({itemId:m.itemId, from:m.to, to:m.from})),
}, null, 2));
