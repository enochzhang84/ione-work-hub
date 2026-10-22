import { useCallback, useEffect, useState } from 'react';
import { activateWindow, fitBounds, maximizeBounds, toggleMaximized, type Area, type Bounds, type DesktopApp, type DesktopWindow, type AppWindowDetails } from '@/lib/desktop/window-policy';
import { useSession } from './use-auth';

export function useDesktopWindows() {
  const { data: session } = useSession();
  const [area, setArea] = useState<Area>({ width: 1200, height: 700 });
  const [windows, setWindows] = useState<DesktopWindow[]>([]);
  useEffect(() => { const resize = () => setArea({ width: Math.max(1, window.innerWidth - 24), height: Math.max(1, window.innerHeight - 162) }); resize(); window.addEventListener('resize', resize); return () => window.removeEventListener('resize', resize); }, []);
  useEffect(() => { setWindows(ws => ws.map(w => ({ ...w, ...(w.maximized ? maximizeBounds(area) : fitBounds(w, area)) }))); }, [area]);
  useEffect(() => { setWindows([]); }, [session?.user.id]);
  const storageKey = `desktop-layout:${session?.user.id ?? 'guest'}`;
  const open = useCallback((app: DesktopApp, details: AppWindowDetails = {}) => {
    let preferred: Bounds | undefined;
    try { const saved: unknown = JSON.parse(localStorage.getItem(storageKey) ?? '{}'); if (saved && typeof saved === 'object') { const v = (saved as Record<string, unknown>)[app]; if (v && typeof v === 'object' && ['x','y','width','height'].every(k => Number.isFinite((v as Record<string, unknown>)[k]))) preferred = v as Bounds; } } catch { /* non-sensitive layout is optional */ }
    setWindows(ws => activateWindow(ws, app, area, preferred, details));
  }, [area, storageKey]);
  const focus = (id: string) => setWindows(ws => ws.map(w => ({ ...w, focused: w.windowId === id, zIndex: w.windowId === id ? Math.max(...ws.map(x => x.zIndex)) + 1 : w.zIndex })));
  const close = (id: string) => setWindows(ws => ws.filter(w => w.windowId !== id));
  const minimize = (id: string) => setWindows(ws => ws.map(w => w.windowId === id ? { ...w, minimized: true, focused: false } : w));
  const maximize = (id: string) => setWindows(ws => ws.map(w => w.windowId === id ? toggleMaximized(w, area) : w));
  const move = (id: string, bounds: Bounds) => setWindows(ws => ws.map(w => w.windowId === id ? { ...w, ...fitBounds(bounds, area) } : w));
  const remember = (app: DesktopApp, bounds: Bounds) => { try { const saved = JSON.parse(localStorage.getItem(storageKey) ?? '{}'); const entries:Record<string,Bounds>={}; for (const [key,value] of Object.entries(saved && typeof saved==='object'?saved:{})) { if (value && typeof value==='object') { const b=value as Bounds; if ([b.x,b.y,b.width,b.height].every(Number.isFinite)) entries[key]=fitBounds(b,area); } } localStorage.setItem(storageKey, JSON.stringify({ ...entries, [app]: fitBounds(bounds, area) })); } catch { /* optional */ } };
  return { windows, area, open, focus, close, minimize, maximize, move, remember };
}