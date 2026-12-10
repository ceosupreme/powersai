import { test } from 'node:test';
import assert from 'node:assert/strict';
const { kindOfIdea, needsCostFirst, alwaysConfirm, goesToOwner, rankReady, suggestDay } = await import('../../src/lib/createContent.ts');

const idea = (o) => ({ id: 'x', title: 'T', hook: null, format: 'reel', purpose_type: null, idea_score: null, due_date: null, tool: null, est_cost: null, maker: 'muse', outline: [], thumbnails: [], ...o });

test('there is no Daily post kind: daily posts stay with the agents', () => {
  assert.equal(kindOfIdea({ format: 'post', purpose_type: 'daily_post' }), null);
  assert.equal(kindOfIdea({ format: 'post', purpose_type: 'teach' }), 'picture');
  assert.equal(kindOfIdea({ format: 'long_form' }), 'long');
  assert.equal(kindOfIdea({ format: 'video', outline: ['a'] }), 'long');
  assert.equal(kindOfIdea({ format: 'video', outline: [] }), 'short');
  assert.equal(kindOfIdea({ format: 'article' }), 'blog');
});
test('every long video goes through the confirm screen, even when its cost reads as free', () => {
  assert.equal(alwaysConfirm('long'), true);
  assert.equal(alwaysConfirm('short'), false);
  assert.equal(needsCostFirst(idea({ tool: 'Muse', est_cost: 'No extra spend: included' }), 'long'), false);
});
test('a long video with no named tool or cost has no Make button', () => {
  assert.equal(needsCostFirst(idea({ tool: 'Muse', est_cost: '' }), 'long'), true);
  assert.equal(needsCostFirst(idea({ tool: null, est_cost: '$3' }), 'long'), true);
  assert.equal(needsCostFirst(idea({}), 'short'), false);
});
test('helpers make pieces with no cost; anything with a cost and every long video goes to the owner', () => {
  assert.equal(goesToOwner('short', null, false), false);
  assert.equal(goesToOwner('short', 'about $4', false), true);
  assert.equal(goesToOwner('long', 'No extra spend', false), true);
  assert.equal(goesToOwner('long', 'about $4', true), false);
});
test('ready ideas: planner picks for the soonest day first, the recommended one before alternatives, then by score', () => {
  const a = idea({ id: 'a', title: 'A', idea_score: 99 }), b = idea({ id: 'b', title: 'B', idea_score: 10 }), c = idea({ id: 'c', title: 'C', idea_score: 20 }), d = idea({ id: 'd', title: 'D', idea_score: 50 });
  const hints = new Map([['b', { why: 'x', post_date: '2026-12-19', recommended: false }], ['c', { why: 'y', post_date: '2026-12-19', recommended: true }]]);
  assert.deepEqual(rankReady([a, b, c, d], hints).map((i) => i.id), ['c', 'b', 'a', 'd']);
});
test('the post day is a suggestion: planner day, then planned day, then the next free day, then next Saturday for a long video', () => {
  const today = '2026-12-10';
  assert.equal(suggestDay('long', idea({}), { why: null, post_date: '2026-12-19', recommended: true }, [], today), '2026-12-19');
  assert.equal(suggestDay('long', idea({ due_date: '2026-12-18' }), undefined, [], today), '2026-12-18');
  const slots = [{ kind: 'youtube', post_date: '2026-12-12', state: 'expired', chosen_by: null, chosen_piece_id: null }, { kind: 'youtube', post_date: '2026-12-19', state: 'open', chosen_by: null, chosen_piece_id: null }];
  assert.equal(suggestDay('long', idea({}), undefined, slots, today), '2026-12-19');
  assert.equal(suggestDay('long', idea({}), undefined, [], today), '2026-12-12');
  assert.equal(suggestDay('short', idea({}), undefined, [{ kind: 'video', post_date: '2026-12-11', state: 'open', chosen_by: 'muse', chosen_piece_id: 'z' }], today), '2026-12-11');
});
