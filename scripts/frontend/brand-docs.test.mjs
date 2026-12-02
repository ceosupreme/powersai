import { test } from 'node:test';
import assert from 'node:assert/strict';
import { splitShelf } from '../../src/lib/brandDocs.ts';
test('shelf shows current kit card, production guide and rules first; superseded versions are history', () => {
  const rows = [
    { id: 'd', subcategory: 'document', status: 'active', title: 'A doc' },
    { id: 'r-old', subcategory: 'brand_rules', status: 'superseded', title: 'Rules v1' },
    { id: 'r', subcategory: 'brand_rules', status: 'active', title: 'Rules v2' },
    { id: 'g', subcategory: 'brand_content', status: 'active', title: 'Guide' },
    { id: 'g-old', subcategory: 'brand_content', status: 'superseded', title: 'Guide v1' },
    { id: 'k', subcategory: 'brand_kit', status: 'active', title: 'Kit card' },
  ];
  const { current, history } = splitShelf(rows);
  assert.deepEqual(current.map(r => r.id), ['k', 'g', 'r', 'd']);
  assert.deepEqual(history.map(r => r.id).sort(), ['g-old', 'r-old']);
});
