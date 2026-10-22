export const DESKTOP_KIND = 'workspace.desktop-preferences';
export const WALLPAPER_KIND = 'workspace.wallpaper';
export const SETTINGS_EXPORT_VERSION = 1;
export const WALLPAPER_MAX_BYTES = 10 * 1024 * 1024;
export const WALLPAPER_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
export const SYSTEM_WALLPAPER_IDS = ['alpine', 'glass', 'fresh', 'solid'] as const;
export const ACCENTS = ['blue', 'green', 'orange', 'pink', 'graphite'] as const;

export type DesktopPreferences = {
  wallpaper: string; fit: 'cover' | 'contain' | 'center' | 'tile'; position: 'center' | 'top' | 'bottom' | 'left' | 'right';
  rotate: 'off' | 'hourly' | 'daily'; rotateSet: string[];
  theme: 'light' | 'dark' | 'system'; accent: (typeof ACCENTS)[number]; translucent: boolean; blur: number; animations: boolean;
  dockSize: number; magnify: boolean; dockPosition: 'bottom' | 'left' | 'right'; dockAutoHide: boolean; dockOpacity: number; dockGap: number;
  clock: '24' | '12'; dateFormat: 'weekday' | 'short' | 'iso' | 'none'; seconds: boolean;
  dockMenu: boolean; desktopMenu: boolean;
  city: string;
};
export const DEFAULT_DESKTOP: DesktopPreferences = {
  wallpaper: 'alpine', fit: 'cover', position: 'center', rotate: 'off', rotateSet: [],
  theme: 'system', accent: 'blue', translucent: true, blur: 18, animations: true,
  dockSize: 52, magnify: true, dockPosition: 'bottom', dockAutoHide: false, dockOpacity: 84, dockGap: 12,
  clock: '24', dateFormat: 'weekday', seconds: false, dockMenu: true, desktopMenu: true, city: '',
};
export const DOCK_KEYS = ['dockSize', 'magnify', 'dockPosition', 'dockAutoHide', 'dockOpacity', 'dockGap'] as const;
export const WALLPAPER_KEYS = ['wallpaper', 'fit', 'position', 'rotate', 'rotateSet'] as const;
export const SHORTCUT_KEYS = ['dockMenu', 'desktopMenu'] as const;
export function defaultsFor(keys: readonly (keyof DesktopPreferences)[]): Partial<DesktopPreferences> {
  return Object.fromEntries(keys.map(k => [k, DEFAULT_DESKTOP[k]])) as Partial<DesktopPreferences>;
}

const pick = <T extends string>(v: unknown, list: readonly T[], d: T): T => (typeof v === 'string' && (list as readonly string[]).includes(v) ? v as T : d);
const num = (v: unknown, min: number, max: number, d: number) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(min, Math.round(v))) : d);
const bool = (v: unknown, d: boolean) => (typeof v === 'boolean' ? v : d);
export function validWallpaperId(v: unknown): v is string {
  return typeof v === 'string' && ((SYSTEM_WALLPAPER_IDS as readonly string[]).includes(v) || /^custom:[0-9a-f-]{36}$/.test(v));
}
export function desktopPreferences(input: unknown): DesktopPreferences {
  const v = input && typeof input === 'object' && !Array.isArray(input) ? input as Record<string, unknown> : {};
  const d = DEFAULT_DESKTOP;
  return {
    wallpaper: validWallpaperId(v['wallpaper']) ? v['wallpaper'] : d.wallpaper,
    fit: pick(v['fit'], ['cover', 'contain', 'center', 'tile'] as const, d.fit),
    position: pick(v['position'], ['center', 'top', 'bottom', 'left', 'right'] as const, d.position),
    rotate: pick(v['rotate'], ['off', 'hourly', 'daily'] as const, d.rotate),
    rotateSet: Array.isArray(v['rotateSet']) ? v['rotateSet'].filter(validWallpaperId).slice(0, 100) : [],
    theme: pick(v['theme'], ['light', 'dark', 'system'] as const, d.theme),
    accent: pick(v['accent'], ACCENTS, d.accent),
    translucent: bool(v['translucent'], d.translucent), blur: num(v['blur'], 0, 40, d.blur), animations: bool(v['animations'], d.animations),
    dockSize: num(v['dockSize'], 40, 72, d.dockSize), magnify: v['magnify'] !== false,
    dockPosition: pick(v['dockPosition'], ['bottom', 'left', 'right'] as const, d.dockPosition),
    dockAutoHide: bool(v['dockAutoHide'], d.dockAutoHide), dockOpacity: num(v['dockOpacity'], 30, 100, d.dockOpacity), dockGap: num(v['dockGap'], 4, 24, d.dockGap),
    clock: pick(v['clock'], ['24', '12'] as const, d.clock), dateFormat: pick(v['dateFormat'], ['weekday', 'short', 'iso', 'none'] as const, d.dateFormat), seconds: bool(v['seconds'], d.seconds),
    dockMenu: bool(v['dockMenu'], d.dockMenu), desktopMenu: bool(v['desktopMenu'], d.desktopMenu),
    city: typeof v['city'] === 'string' ? v['city'].slice(0, 120) : '',
  };
}

/** Export contains only display preferences: no tokens, files, pins or business rows. */
export function exportSettings(p: DesktopPreferences) {
  return { app: 'ioneApps Toolbox', type: 'desktop-settings', version: SETTINGS_EXPORT_VERSION, exported_at: new Date().toISOString(), settings: p };
}
export function parseSettingsImport(text: string): { ok: true; settings: DesktopPreferences } | { ok: false; error: string } {
  let raw: unknown;
  try { raw = JSON.parse(text); } catch { return { ok: false, error: 'invalid-json' }; }
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { ok: false, error: 'invalid-format' };
  const r = raw as Record<string, unknown>;
  if (r['type'] !== 'desktop-settings' || !r['settings'] || typeof r['settings'] !== 'object') return { ok: false, error: 'invalid-format' };
  if (r['version'] !== SETTINGS_EXPORT_VERSION) return { ok: false, error: 'unsupported-version' };
  return { ok: true, settings: desktopPreferences(r['settings']) };
}
export function validateWallpaperFile(file: { type: string; size: number }, max = WALLPAPER_MAX_BYTES): 'type' | 'size' | null {
  if (!(WALLPAPER_TYPES as readonly string[]).includes(file.type)) return 'type';
  if (file.size > max) return 'size';
  return null;
}
/** Deterministic rotation slot so all tabs agree; no background work while closed. */
export function rotationPick(set: string[], mode: DesktopPreferences['rotate'], now: number): string | null {
  if (mode === 'off' || set.length === 0) return null;
  const slot = Math.floor(now / (mode === 'hourly' ? 3600000 : 86400000));
  return set[slot % set.length] ?? null;
}
export function formatClock(d: Date, p: Pick<DesktopPreferences, 'clock' | 'seconds' | 'dateFormat'>, lang: string) {
  const time = d.toLocaleTimeString(lang, { hour: '2-digit', minute: '2-digit', ...(p.seconds ? { second: '2-digit' } : {}), hour12: p.clock === '12' });
  const pad = (n: number) => String(n).padStart(2, '0');
  const date = p.dateFormat === 'none' ? '' : p.dateFormat === 'iso' ? `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}` : d.toLocaleDateString(lang, p.dateFormat === 'weekday' ? { month: 'short', day: 'numeric', weekday: 'short' } : { year: 'numeric', month: 'numeric', day: 'numeric' });
  return { date, time };
}
