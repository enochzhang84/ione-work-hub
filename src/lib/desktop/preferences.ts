export const DESKTOP_KIND = 'workspace.desktop-preferences';
export type DesktopPreferences = { wallpaper: string; fit: 'cover' | 'contain' | 'center'; theme: 'light' | 'dark' | 'system'; dockSize: number; magnify: boolean; city: string };
export const DEFAULT_DESKTOP: DesktopPreferences = { wallpaper: 'alpine', fit: 'cover', theme: 'system', dockSize: 52, magnify: true, city: '' };
export function desktopPreferences(input: unknown): DesktopPreferences {
  const v = input && typeof input === 'object' && !Array.isArray(input) ? input as Record<string, unknown> : {};
  return { wallpaper: typeof v['wallpaper'] === 'string' && ['alpine', 'glass', 'fresh', 'solid'].includes(v['wallpaper']) ? v['wallpaper'] : 'alpine', fit: v['fit'] === 'contain' || v['fit'] === 'center' ? v['fit'] : 'cover', theme: v['theme'] === 'light' || v['theme'] === 'dark' ? v['theme'] : 'system', dockSize: typeof v['dockSize'] === 'number' ? Math.min(56, Math.max(40, v['dockSize'])) : 52, magnify: v['magnify'] !== false, city: typeof v['city'] === 'string' ? v['city'].slice(0, 120) : '' };
}