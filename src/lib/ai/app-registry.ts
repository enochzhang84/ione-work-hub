import { z } from 'zod';
import { APP_ROUTES, resolveAppLaunch } from '@/lib/desktop/app-launch-policy';
import { SYSTEM_ROUTES, APP_TITLES, APP_ICONS, type DockTarget } from '@/lib/desktop/dock-policy';
import type { DesktopApp } from '@/lib/desktop/window-policy';

export type ToolboxApp = {
  app_id: string;
  source: 'builtin' | 'toolbox' | 'my-tools' | 'website';
  name: string; nameEn: string | null; aliases: string[];
  category: string | null; description: string | null; route: string | null; status: string;
  launch: DockTarget | null;
  launchParams?: { category: string };
  sourceLink?: string | null;
  unavailableReason?: string;
};
export const launchParameters = z.object({ category: z.string().nullable() }).strict().nullable();
export const openAppInput = z.object({ app_id: z.string(), parameters: launchParameters }).strict();
export type OpenAppInput = z.infer<typeof openAppInput>;
export const launchReceipt = z.object({ toolCallId: z.string().min(1).max(200), appId: z.string().min(1).max(200), result: z.enum(['opened', 'focused', 'unavailable']), windowId: z.string().nullable() }).strict();
export type LaunchReceipt = z.infer<typeof launchReceipt>;
export type AppLaunchResult = { result: LaunchReceipt['result']; windowId: string | null };

/** Project the existing route registry, never manufacture a second list of apps. */
export function registeredDesktopApps(): ToolboxApp[] {
  const routes = new Map<DesktopApp, string>();
  for (const [route, app] of Object.entries(APP_ROUTES)) if (app !== 'desktop') routes.set(app, route);
  for (const [app, route] of Object.entries(SYSTEM_ROUTES)) routes.set(app as DesktopApp, route);
  return [...routes].map(([id, route]) => ({
    app_id: id, source: 'builtin', name: APP_TITLES[id]?.[1] ?? id, nameEn: APP_TITLES[id]?.[0] ?? null,
    aliases: id === 'drive' ? ['私人云盘', '我的网盘', '私人网盘', '网盘', '云盘', 'Cloud Drive'] : id === 'ai' ? ['AI助手', '人工智能助手'] : [],
    category: 'Toolbox', description: id === 'drive' ? '已注册的私人云盘入口；文件存储和文件操作尚未实现。' : null,
    route, status: id === 'drive' ? 'placeholder' : 'registered',
    launch: { source: 'system', id, appId: `system:${id}`, name: APP_TITLES[id]?.[1] ?? id, icon: APP_ICONS[id] ?? null, route, launchMode: 'window', windowApp: id },
  }));
}
/** Aliases are attached only to the corresponding real catalog row, not its container. */
export function catalogAppAliases(name: string, nameEn: string | null): string[] {
  return /^(unit converter|单位换算)$/i.test(nameEn ?? name) ? ['单位换算', '换算工具', '换算器'] : [];
}
const normalize = (value: string) => value.normalize('NFKC').trim().toLowerCase().replace(/\s+/g, '');
function matchRank(app: ToolboxApp, needle: string): number {
  const names = [app.name, app.nameEn ?? '', ...app.aliases].map(normalize).filter(Boolean);
  if (names.includes(needle) || normalize(app.app_id) === needle) return 0;
  if (names.some(name => name.includes(needle))) return 1;
  if ([app.category ?? '', app.description ?? ''].some(value => normalize(value).includes(needle))) return 2;
  return 3;
}
export function searchRegisteredApps(apps: ToolboxApp[], query: string): ToolboxApp[] {
  const needle = normalize(query); if (!needle || query.length > 80) return [];
  return apps.map((app, index) => ({ app, index, rank: matchRank(app, needle) })).filter(row => row.rank < 3)
    .sort((a, b) => a.rank - b.rank || Number(!a.app.launch) - Number(!b.app.launch) || a.index - b.index).map(row => row.app);
}
export function findRegisteredApp(apps: ToolboxApp[], name: string): ToolboxApp | null {
  const matches = searchRegisteredApps(apps, name);
  const first = matches[0]; if (!first) return null;
  const rank = matchRank(first, normalize(name));
  // Ambiguous partial names must not silently launch a random app.
  if (rank > 0 && matches.some(app => app.app_id !== first.app_id && matchRank(app, normalize(name)) === rank)) return null;
  return first;
}
export function resolveRegisteredLaunch(apps: ToolboxApp[], input: OpenAppInput): { app: ToolboxApp; target: DockTarget } | null {
  if (input.app_id.length > 200) return null;
  const app = apps.find(row => row.app_id === input.app_id);
  if (!app?.launch || ['paused', 'developing', 'pending'].includes(app.status)) return null;
  const category = input.parameters?.category;
  if (category && (app.app_id !== 'tools' || category !== app.launchParams?.category)) return null;
  const target = { ...app.launch };
  const selectedCategory = category;
  if (selectedCategory) target.route = `/app/tools?${new URLSearchParams({ category: selectedCategory })}`;
  return { app, target };
}
/** No external tabs, admin paths, guessed routes or app-controlled arbitrary parameters. */
export function isVerifiedWindowTarget(target: DockTarget, origin: string): boolean {
  if (target.launchMode === 'mytool') return target.source === 'mytool' && target.appId === `mytool:${target.selectionId}` && target.windowApp === (target.catalogGroup ? 'my-tools' : target.appId) && target.route === '/my-tools';
  if (!target.route || !target.windowApp) return false;
  const result = resolveAppLaunch(target.route, origin);
  return result.mode === 'window' && result.app !== 'desktop' && result.app === target.windowApp;
}