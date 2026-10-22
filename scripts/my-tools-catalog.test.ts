import { describe, expect, test } from 'bun:test';
import { toPublicCatalog } from '../src/lib/my-tools/catalog-policy';
import { resolveTool } from '../src/components/my-tools/runtime/resolve';

const page = { id: 'p', fields: { title: 'Tools' } };
const rows = [
  { id: 'c1', kind: 'x.category', fields: { title: 'A', is_visible: true, status: 'live' } },
  { id: 'c2', kind: 'x.category', fields: { title: 'Hidden', is_visible: false } },
  { id: 'i1', kind: 'x.item', fields: { title: 'ok', category_id: 'c1', is_visible: true, status: 'live', content: 'secret' } },
  { id: 'i2', kind: 'x.item', fields: { title: 'hidden status', category_id: 'c1', status: 'hidden' } },
  { id: 'i3', kind: 'x.item', fields: { title: 'in hidden category', category_id: 'c2' } },
  { id: 'i4', kind: 'x.item', fields: { title: 'child', category_id: 'c1', parent_id: 'i2' } },
];

describe('front-end My Tools catalog', () => {
  const out = toPublicCatalog(page, rows);
  test('hidden categories are not shown', () => expect(out.categories.map(c => c.id)).toEqual(['c1']));
  test('only visible items in visible categories with visible parents are shown', () => expect(out.items.map(i => i.id)).toEqual(['i1']));
  test('admin-only fields are not returned', () => expect(Object.keys(out.items[0]!)).not.toContain('content'));
  test('ported keys run in-window; unported keys report pending', () => {
    expect(resolveTool('app:converter:length-m', null)).toEqual({ type: 'runtime', kind: 'converter', key: 'length-m' });
    expect(resolveTool('app:drive-c1', null)).toMatchObject({ type: 'runtime', kind: 'c1-exam', key: 'theory' });
    expect(resolveTool(null, 'http://insecure.example')).toEqual({ type: 'none' });
  });
});
