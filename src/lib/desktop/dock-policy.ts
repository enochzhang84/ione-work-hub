import type { DesktopApp, DesktopWindow } from './window-policy';

export const SYSTEM_ROUTES: Record<DesktopApp, string> = { directory: '/app/resources', common: '/app?dockWindow=common', favorites: '/app/favorites', recent: '/app/recent', drive: '/app/private-drive', settings: '/app/settings', account: '/app/account', 'my-tools': '/my-tools' };
export const DEFAULT_DOCK_APPS = ['directory', 'drive', 'my-tools'] as const;
export const APP_TITLES = { directory: ['Web Directory', '网站大全'], common: ['Common Software', '常用软件'], favorites: ['Favorites', '收藏夹'], recent: ['Recent', '最近使用'], drive: ['Private Drive', '私人云盘'], shortcuts: ['Console', '控制台'], settings: ['Settings', '设置'], account: ['Account', '账户信息'], 'my-tools': ['My Tools', '我的工具'] };
export const APP_ICONS: Record<DesktopApp, string> = { directory: 'Globe', common: 'LayoutGrid', favorites: 'Star', recent: 'Clock', drive: 'HardDrive', settings: 'Settings', account: 'CircleUser', 'my-tools': 'Package' };
export type DockSource = { source: string; id: string; appId: string };
export type DockPin = DockSource & { order: number; pinned: boolean; created_at: string; updated_at: string };
export type DockTarget = DockSource & { name: string; icon: string | null; route: string | null; launchMode: 'window' | 'route' | 'external' | 'mytool' | 'unavailable'; windowApp?: DesktopApp | undefined; selectionId?: string; unavailable?: string };

export function windowAppForRoute(route: string): DesktopApp | undefined {
  const path = route.replace(/\/$/, '');
  return (Object.entries(SYSTEM_ROUTES).find(([, url]) => url === path)?.[0]) as DesktopApp | undefined;
}
export function safeLaunchRoute(value: string | null): string | null {
  if (!value) return null;
  if (/^\/(?!\/)/.test(value) && !/[\\\u0000-\u001f]/.test(value)) return value;
  try { const u = new URL(value); return ['https:', 'http:'].includes(u.protocol) && !u.username && !u.password ? u.href : null; } catch { return null; }
}
export function targetIdentity(route: string | null, fallback: string): string {
  const safe = safeLaunchRoute(route);
  if (!safe) return fallback;
  const window = windowAppForRoute(safe);
  return window ? `system:${window}` : /^https?:/.test(safe) ? `external:${safe}` : `route:${safe.replace(/\/$/, '')}`;
}
export function systemSource(id: DesktopApp): DockSource { return { source: 'system', id, appId: `system:${id}` }; }
export function dockPins(value: unknown): DockPin[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((v, index) => {
    if (!v || typeof v !== 'object' || typeof v.source !== 'string' || typeof v.id !== 'string' || typeof v.appId !== 'string') return [];
    return [{ ...v, order: Number.isFinite(v.order) ? v.order : index, pinned: v.pinned !== false, created_at: typeof v.created_at === 'string' ? v.created_at : '', updated_at: typeof v.updated_at === 'string' ? v.updated_at : '' } as DockPin];
  });
}
export function setDockPin(rows: DockPin[], source: DockSource, pinned: boolean, at: string): DockPin[] {
  if (DEFAULT_DOCK_APPS.some(id => source.appId === `system:${id}`)) return rows;
  const found = rows.find(r => r.appId === source.appId);
  if (found?.pinned === pinned) return rows;
  const next = found ? rows.map(r => r.appId === source.appId ? { ...r, pinned, updated_at: at } : r) : pinned ? [...rows, { source: source.source, id: source.id, appId: source.appId, pinned, order: rows.length, created_at: at, updated_at: at }] : rows;
  return next;
}
export function reorderDockPins(rows: DockPin[], from: string, to: string, at: string): DockPin[] {
  const sorted = [...rows].sort((a, b) => a.order - b.order);
  const i = sorted.findIndex(r => r.appId === from && r.pinned); const j = sorted.findIndex(r => r.appId === to && r.pinned);
  if (i < 0 || j < 0 || i === j) return rows;
  const [moved] = sorted.splice(i, 1); if (!moved) return rows;
  sorted.splice(j, 0, moved);
  return sorted.map((r, order) => ({ ...r, order, updated_at: at }));
}
export function dockGroups(targets: DockTarget[], pins: DockPin[], windows: DesktopWindow[]) {
  const byId = new Map(targets.map(t => [t.appId, t]));
  const defaults = DEFAULT_DOCK_APPS.flatMap(id => { const t = byId.get(`system:${id}`); return t ? [t] : []; });
  const seen = new Set(defaults.map(t => t.appId));
  const custom = [...pins].sort((a, b) => a.order - b.order).flatMap(pin => {
    if (!pin.pinned || seen.has(pin.appId)) return [];
    seen.add(pin.appId);
    return [byId.get(pin.appId) ?? { ...pin, name: pin.appId, icon: null, route: null, launchMode: 'unavailable' as const }];
  });
  const fixedWindows = new Set([...defaults, ...custom].map(t => t.windowApp).filter(Boolean));
  const running = windows.flatMap(w => {
    if (fixedWindows.has(w.appId)) return [];
    fixedWindows.add(w.appId);
    const t = byId.get(`system:${w.appId}`); return t ? [t] : [];
  });
  return { defaults, custom, running };
}
export function dockWindow(target: DockTarget, windows: DesktopWindow[]) { return target.windowApp ? windows.find(w => w.appId === target.windowApp) : undefined; }
export function mergeDockFields(fields: Record<string, unknown>, pins: DockPin[]) {
  const old = fields['dock'] && typeof fields['dock'] === 'object' && !Array.isArray(fields['dock']) ? fields['dock'] as Record<string, unknown> : {};
  return { ...fields, dock: { ...old, pins } };
}
/** Custom website shortcut stored inside the Dock pin itself (source 'link'). Only http/https without credentials. */
export function validateShortcutUrl(value: string): string | null {
  const raw = value.trim(); if (!raw) return null;
  try { const u = new URL(/^[a-z][a-z0-9+.-]*:/i.test(raw) ? raw : `https://${raw}`); return ['https:', 'http:'].includes(u.protocol) && !u.username && !u.password && u.hostname.includes('.') ? u.href : null; } catch { return null; }
}
export type LinkPin = DockPin & { name: string; url: string };
export function isLinkPin(p: DockPin): p is LinkPin { const r = p as Partial<LinkPin>; return p.source === 'link' && typeof r.name === 'string' && typeof r.url === 'string'; }
export function addLinkPin(rows: DockPin[], id: string, name: string, url: string, at: string): DockPin[] {
  const safe = validateShortcutUrl(url); const title = name.trim().slice(0, 60);
  if (!safe || !title) return rows;
  if (rows.some(r => r.pinned && isLinkPin(r) && r.url === safe)) return rows;
  return [...rows, { source: 'link', id, appId: `link:${id}`, name: title, url: safe, pinned: true, order: rows.length, created_at: at, updated_at: at } as LinkPin];
}
export function editLinkPin(rows: DockPin[], appId: string, name: string, url: string, at: string): DockPin[] {
  const safe = validateShortcutUrl(url); const title = name.trim().slice(0, 60);
  if (!safe || !title) return rows;
  return rows.map(r => r.appId === appId && isLinkPin(r) ? { ...r, name: title, url: safe, updated_at: at } : r);
}
