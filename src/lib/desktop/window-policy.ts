export type SystemDesktopApp = 'directory' | 'common' | 'favorites' | 'recent' | 'drive' | 'settings' | 'account' | 'my-tools';
export type DesktopApp = SystemDesktopApp | 'desktop' | 'ai' | 'tools' | 'data' | 'templates' | 'photo-wall' | 'pc-builder' | 'nas-builder' | 'network-builder' | 'c1-practice' | 'c1-exam' | `tool:${string}` | `mytool:${string}`;
export const DOCK_APPS = ['directory', 'common', 'favorites', 'recent', 'drive', 'shortcuts', 'settings', 'account'] as const;
export type Bounds = { x: number; y: number; width: number; height: number };
export type Area = { width: number; height: number };
export type AppWindowDetails = { route?: string; title?: string; icon?: string | null };
export type DesktopWindow = Bounds & AppWindowDetails & { windowId: string; appId: DesktopApp; minimized: boolean; maximized: boolean; focused: boolean; zIndex: number; previousBounds: Bounds | null };
export function fitBounds(b: Bounds, area: Area): Bounds {
  const width = Math.min(Math.max(b.width, Math.min(360, area.width)), area.width);
  const height = Math.min(Math.max(b.height, Math.min(280, area.height)), area.height);
  return { width, height, x: Math.max(0, Math.min(b.x, area.width - width)), y: Math.max(0, Math.min(b.y, area.height - height)) };
}
export function maximizeBounds(area: Area): Bounds { return { x: 0, y: 0, width: area.width, height: area.height }; }
export function activateWindow(windows: DesktopWindow[], appId: DesktopApp, area: Area, preferred?: Bounds, details: AppWindowDetails = {}): DesktopWindow[] {
  const z = Math.max(0, ...windows.map(w => w.zIndex)) + 1;
  if (windows.some(w => w.appId === appId)) return windows.map(w => ({ ...w, focused: w.appId === appId, ...(w.appId === appId ? { ...details, minimized: false, zIndex: z } : {}) }));
  const compact = area.width < 768;
  const bounds = compact ? maximizeBounds(area) : fitBounds(preferred ?? { x: 50 + windows.length * 24, y: 26 + windows.length * 18, width: Math.min(960, area.width - 100), height: Math.min(650, area.height - 60) }, area);
  return [...windows.map(w => ({ ...w, focused: false })), { ...bounds, ...details, windowId: appId, appId, minimized: false, maximized: compact, focused: true, zIndex: z, previousBounds: null }];
}
export function toggleMaximized(w: DesktopWindow, area: Area): DesktopWindow {
  return w.maximized ? { ...w, ...fitBounds(w.previousBounds ?? { x: 24, y: 24, width: 800, height: 560 }, area), maximized: false, previousBounds: null } : { ...w, ...maximizeBounds(area), maximized: true, previousBounds: { x: w.x, y: w.y, width: w.width, height: w.height } };
}