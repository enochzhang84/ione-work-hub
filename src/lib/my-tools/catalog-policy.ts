export type PublicCategory = { id: string; title: string; icon: string | null; description: string | null; sort_order: number };
export type PublicItem = {
  id: string; category_id: string | null; parent_id: string | null; title: string; subtitle: string | null;
  description: string | null; icon: string | null; sort_order: number; status: 'live' | 'developing' | 'paused';
  link_url: string | null; external_url: string | null;
};
export type PublicCatalog = { pageTitle: string | null; categories: PublicCategory[]; items: PublicItem[] };

type Row = { id: string; kind?: string; fields: unknown };
const obj = (v: unknown): Record<string, unknown> => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : {});
const str = (v: unknown) => (typeof v === 'string' && v.trim() ? v : null);
const num = (v: unknown) => (typeof v === 'number' ? v : Number(v) || 0);

/** Front-end visibility rule: only is_visible rows whose status is not hidden; children need a visible parent and category. */
export function isShown(f: Record<string, unknown>) {
  return f['is_visible'] !== false && f['status'] !== 'hidden';
}

export function toPublicCatalog(page: Row, rows: Row[]): PublicCatalog {
  const categories = rows.filter(r => r.kind?.endsWith('.category') && isShown(obj(r.fields))).map(r => {
    const f = obj(r.fields);
    return { id: r.id, title: str(f['title']) ?? '', icon: str(f['icon']), description: str(f['description']), sort_order: num(f['sort_order']) };
  }).sort((a, b) => a.sort_order - b.sort_order);
  const catIds = new Set(categories.map(c => c.id));
  const raw = rows.filter(r => r.kind?.endsWith('.item') && isShown(obj(r.fields)));
  const topIds = new Set(raw.filter(r => !str(obj(r.fields)['parent_id'])).map(r => r.id));
  const items: PublicItem[] = raw.map((r): PublicItem => {
    const f = obj(r.fields);
    const s = f['status'];
    return {
      id: r.id, category_id: str(f['category_id']), parent_id: str(f['parent_id']), title: str(f['title']) ?? '',
      subtitle: str(f['subtitle']), description: str(f['description']), icon: str(f['icon']), sort_order: num(f['sort_order']),
      status: s === 'developing' || s === 'paused' ? s : 'live',
      link_url: str(f['link_url']), external_url: str(f['external_url']),
    };
  }).filter(i => (i.category_id === null || catIds.has(i.category_id)) && (i.parent_id === null || topIds.has(i.parent_id)))
    .sort((a, b) => a.sort_order - b.sort_order);
  return { pageTitle: str(obj(page.fields)['title']), categories, items };
}
