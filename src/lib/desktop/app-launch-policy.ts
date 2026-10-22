import type { DesktopApp } from './window-policy';

export type AppLaunch = { mode: 'window'; app: DesktopApp; route: string } | { mode: 'external' | 'admin'; route: string } | { mode: 'unavailable'; reason: string };
export const APP_ROUTES: Record<string, DesktopApp> = {
  '/app': 'desktop', '/app/resources': 'directory', '/app/favorites': 'favorites', '/app/recent': 'recent',
  '/app/private-drive': 'drive', '/app/settings': 'settings', '/app/account': 'account', '/my-tools': 'my-tools',
  '/app/ai': 'ai', '/app/tools': 'tools', '/app/data': 'data', '/app/templates': 'templates',
  '/app/tools/photo-wall': 'photo-wall', '/my-tools/pc-builder': 'pc-builder', '/my-tools/nas-builder': 'nas-builder',
  '/my-tools/network-builder': 'network-builder', '/my-tools/c1-practice': 'c1-practice', '/my-tools/c1-exam': 'c1-exam',
};
/** Browser-safe dispatch only. Authentication and business permissions remain in their existing views/services. */
export function resolveAppLaunch(value: string | null, origin: string, explicitAdmin = false): AppLaunch {
  if (!value || /[\\\u0000-\u001f]/.test(value) || value.startsWith('//')) return { mode: 'unavailable', reason: 'invalid-url' };
  let url: URL;
  try { url = new URL(value, origin); } catch { return { mode: 'unavailable', reason: 'invalid-url' }; }
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) return { mode: 'unavailable', reason: 'invalid-url' };
  if (url.origin !== origin) return { mode: 'external', route: url.href };
  const path = url.pathname.replace(/\/$/, '') || '/';
  const route = path + url.search + url.hash;
  if (/^\/admin(?:\/|$)/.test(path)) return explicitAdmin ? { mode: 'admin', route } : { mode: 'unavailable', reason: 'administration-is-not-an-app' };
  if (path === '/app' && url.searchParams.get('dockWindow') === 'common') return { mode: 'window', app: 'common', route };
  const app = APP_ROUTES[path];
  if (app) return { mode: 'window', app, route };
  if (/^\/app\/ai\/[^/]+$/.test(path)) return { mode: 'window', app: 'ai', route };
  const photo = path.match(/^\/app\/tools\/photo-wall\/([^/]+)$/);
  if (photo) return { mode: 'window', app: 'photo-wall', route };
  const tool = path.match(/^\/app\/tools\/([^/]+)$/);
  if (tool?.[1]) { try { return { mode: 'window', app: `tool:${decodeURIComponent(tool[1])}`, route }; } catch { return { mode:'unavailable',reason:'invalid-url' }; } }
  return { mode: 'unavailable', reason: 'no-app-view' };
}

export function isPlainLaunch(event: { button: number; metaKey: boolean; ctrlKey: boolean; shiftKey: boolean; altKey: boolean; defaultPrevented: boolean }) {
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey && !event.defaultPrevented;
}