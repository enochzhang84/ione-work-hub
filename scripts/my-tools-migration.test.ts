import { test, expect } from 'bun:test';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import JSZip from 'jszip';
import { isMyToolsAdmin, ensureAdmin } from '../src/lib/my-tools/admin-access';
import { belongsToMyToolsRecord, CMS_KINDS } from '../src/lib/my-tools/cms-policy';
import { authorizeExport, reviewSelection } from '../src/lib/my-tools/module-export-policy';
import { moduleInventory } from '../src/lib/my-tools/module-inventory.server';
import { exportSnapshot } from '../src/lib/my-tools/module-export-snapshot.server';
import { exportPayloads } from '../src/lib/my-tools/module-export-payloads.server';

test('migration retains exactly the nineteen real candidate modules', () => {
  const expected = ['calculator','converter','currency','bible','c1-exam','c1-bank','automotive','photo-wall','solution-builder','ai-tools','dev-tools','text-tools','image-tools','pdf-tools','file-hash','network-tools','lookup-tools','time-tools','simple-tools'];
  expect(moduleInventory.modules.map(module => module.id)).toEqual(expected);
  expect(exportSnapshot.modules.map(module => module.id)).toEqual(expected);
});
test('ordinary users cannot access migrated administrator functions', () => { expect(isMyToolsAdmin(['user'])).toBe(false); });
test('current admin role retains access to migrated tool management', () => { expect(isMyToolsAdmin(['admin'])).toBe(true); });
test('current super_admin role retains access to migrated tool management', () => { expect(isMyToolsAdmin(['super_admin'])).toBe(true); });
test('administrator verification queries the authenticated caller and propagates denial', async () => {
  const filters: string[][] = [];
  const query = { select: () => query, eq: (key: string, value: string) => { filters.push([key,value]); return Promise.resolve({ data: [{ role: 'user' }], error: null }); } };
  const context = { userId: 'caller', supabase: { from: () => query } } as unknown as Parameters<typeof ensureAdmin>[0];
  await expect(ensureAdmin(context)).rejects.toThrow('Forbidden');
  expect(filters).toEqual([['user_id','caller']]);
});
test('migrated management cannot target original catalog or another owners records', () => {
  expect(belongsToMyToolsRecord({ user_id: 'caller', kind: CMS_KINDS.item }, 'caller')).toBe(true);
  expect(belongsToMyToolsRecord({ user_id: 'caller', kind: 'notes' }, 'caller')).toBe(false);
  expect(belongsToMyToolsRecord({ user_id: 'other', kind: CMS_KINDS.item }, 'caller')).toBe(false);
});
test('export requires explicit confirmation bound to the reviewed source digest', () => {
  const review = reviewSelection(exportSnapshot, ['calculator']);
  expect(() => authorizeExport(exportSnapshot, ['calculator'], review.digest, false)).toThrow();
  expect(() => authorizeExport(exportSnapshot, ['calculator'], 'stale', true)).toThrow();
  expect(authorizeExport(exportSnapshot, ['calculator'], review.digest, true).modules[0]?.id).toBe('calculator');
});
for (const module of exportSnapshot.modules) test(`${module.id} ZIP retains real source bytes and verified checksums`, async () => {
  expect(module.installable).toBe(false);
  const payload = exportPayloads[module.id];
  if (!payload) throw new Error(`Missing ${module.id} source package`);
  const zip = await JSZip.loadAsync(payload, { base64: true });
  for (const file of module.files) {
    const archived = zip.file(`${module.id}/${file.path}`);
    if (!archived) throw new Error(`Missing source file ${file.path}`);
    const bytes = await archived.async('uint8array');
    expect(createHash('sha256').update(bytes).digest('hex')).toBe(file.sha256);
    expect(Buffer.from(bytes).equals(readFileSync(`migration-source/lioneapps/${file.sourcePath}`))).toBe(true);
  }
});