import assert from 'node:assert/strict';
import test from 'node:test';
import { contentId, handleBrief } from '../../supabase/functions/lotpulse-content-brief/bridge.ts';
import { guardEdgeRequest } from '../../supabase/functions/_shared/auth-guard.ts';

const owner = '00000000-0000-4000-8000-000000000001';
const venue = '00000000-0000-4000-8000-000000000002';
const item = '00000000-0000-4000-8000-000000000003';
const key = '00000000-0000-4000-8000-000000000004';
const mapping = JSON.stringify({ [owner]: { kitchen: venue } });
const scope = { owner_id: owner, brief_key: key, niche_key: 'kitchen' };
const brief = { ...scope, item_id: item, product_name: 'Pan', direction: 'Show the eggs releasing on camera.', due_date: '2026-12-08' };
const url = 'https://example.test/functions/v1/lotpulse-content-brief';
const post = body => new Request(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
const get = query => new Request(url + '?' + new URLSearchParams(query));
function sampleStore() {
  const rows = new Map();
  const links = new Map();
  const store = {
    async insert(row) { if (rows.has(row.id)) return 'duplicate'; rows.set(row.id, row); return 'created'; },
    async find(projectId, contentId) {
      const row = rows.get(contentId);
      return row?.project_id === projectId ? { id: row.id, stage: row.stage, origin: row.brief.lotpulse } : null;
    },
    async placements(projectId, contentId) { return links.get(projectId + '/' + contentId) ?? []; },
  };
  return { rows, links, store };
}

test('dedicated credential precedes all human and platform credentials, only GET and POST', async () => {
  const secret = 'a-test-secret-long-enough-for-this-test-only';
  const env = name => ({ LOTPULSE_HQ_BRIDGE_SECRET: secret, SUPABASE_SERVICE_ROLE_KEY: 'example-service-key' })[name];
  const guarded = (token, method = 'POST', getter = env) => guardEdgeRequest(new Request(url, { method, headers: { Authorization: 'Bearer ' + token } }),
    'lotpulse-content-brief', { env: getter, fetch() { throw new Error('This endpoint must authorize locally'); } });
  assert.equal(await guarded(secret), null);
  assert.equal(await guarded(secret, 'GET'), null);
  for (const token of ['wrong', 'example-service-key', 'anonymous', '']) assert.equal((await guarded(token)).status, 401);
  assert.equal((await guarded(secret, 'DELETE')).status, 405);
  assert.equal((await guarded(secret, 'POST', () => undefined)).status, 503);
});

test('concurrent deliveries make one Studio idea; replay preserves HQ edits and returns scoped receipts', async () => {
  const { rows, links, store } = sampleStore();
  const sends = await Promise.all([handleBrief(post(brief), mapping, store), handleBrief(post(brief), mapping, store)]);
  assert.deepEqual(sends.map(s => s.status).sort(), [200, 201]);
  const id = (await sends[0].json()).content_id;
  assert.equal(rows.size, 1);
  assert.match(id, /^[a-f0-9-]{14}5/);
  const row = rows.get(id);
  assert.equal(row.project_id, venue);
  assert.equal(row.stage, 'idea'); assert.equal(row.format, 'short');
  assert.equal(row.brief.summary, brief.direction); assert.equal(row.due_date, brief.due_date);
  row.title = 'An edited HQ title'; row.stage = 'script';
  const receipts = [{ channel: 'tiktok', status: 'published', verified_at: '2026-12-07T12:00:00Z', live_url: 'https://example.test/post' }];
  links.set(venue + '/' + id, receipts);
  assert.deepEqual(await (await handleBrief(get(scope), mapping, store)).json(), { content_id: id, stage: 'script', created: false, placements: receipts });
  assert.equal((await handleBrief(post({ ...brief, direction: 'Changed on sender replay' }), mapping, store)).status, 200);
  assert.equal(row.brief.summary, brief.direction); assert.equal(row.title, 'An edited HQ title');
  assert.equal((await handleBrief(post({ ...brief, item_id: key }), mapping, store)).status, 409);
  assert.equal((await handleBrief(get(scope), JSON.stringify({ [owner]: { kitchen: item } }), store)).status, 404);
});

test('owner and niche must match the allowlist; malformed scopes and inputs never write', async () => {
  const { rows, store } = sampleStore();
  for (const input of [{ ...brief, owner_id: item }, { ...brief, niche_key: 'another-niche' }]) {
    assert.equal((await handleBrief(post(input), mapping, store)).status, 403);
  }
  for (const input of [{ ...brief, project_id: venue }, { ...brief, due_date: '2026-02-30' }, { ...brief, hook: 'x'.repeat(251) },
    { ...brief, owner_id: 'nope' }, { ...brief, niche_key: 'bad/key' }]) {
    assert.equal((await handleBrief(post(input), mapping, store)).status, 400);
  }
  assert.equal((await handleBrief(post(brief), undefined, store)).status, 503);
  assert.equal((await handleBrief(get(scope), mapping, store)).status, 404);
  assert.notEqual(await contentId(scope), await contentId({ ...scope, owner_id: item }));
  assert.equal((await handleBrief(post({ ...brief, direction: 'x'.repeat(17000) }), mapping, store)).status, 413);
  assert.equal(rows.size, 0);
});

test('niche discovery returns only active slugs for the selected owner and hides project IDs', async () => {
  const { store } = sampleStore();
  const routes = JSON.stringify({ [owner]: { kitchen: venue, 'home-tech': item }, [key]: { shoes: key } });
  assert.deepEqual(await (await handleBrief(get({ owner_id: owner }), routes, store)).json(), { niches: ['home-tech', 'kitchen'] });
  assert.deepEqual(await (await handleBrief(get({ owner_id: venue }), routes, store)).json(), { niches: [] });
  assert.equal((await handleBrief(get({ owner_id: owner }), 'invalid', store)).status, 503);
  assert.equal((await handleBrief(get({ owner_id: owner, niche_key: 'kitchen' }), routes, store)).status, 400);
});
