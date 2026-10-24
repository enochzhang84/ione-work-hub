import { tool } from 'ai';
import { z } from 'zod';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';
import { CMS_KINDS } from '@/lib/my-tools/cms-policy';
import { toPublicCatalog } from '@/lib/my-tools/catalog-policy';
import { selectAITimezone, validAITimezone } from './timezone';
import { createToolExecutor } from './tool-diagnostics';
import { registeredDesktopApps, catalogAppAliases, searchRegisteredApps, findRegisteredApp, openAppInput, type ToolboxApp } from './app-registry';
import { resolveAppLaunch } from '@/lib/desktop/app-launch-policy';
import { resolveTool } from '@/components/my-tools/runtime/resolve';
import { COMMON_KIND, commonKeys } from '@/lib/workspace-policy';
export type { ToolboxApp } from './app-registry';

/**
 * Read-only AI tool registry (V1.6-A3).
 * Every tool is server-executed, zod-validated and read-only: no writes, no deletes,
 * no arbitrary JavaScript/SQL/system command execution.
 */

/** Resolve a client-supplied IANA timezone; invalid or missing values fall back to UTC. */
export function resolveTimezone(input?: string): string {
  return validAITimezone(input) ?? 'UTC';
}

/** Current date/time from the trusted server runtime, formatted for the given timezone. Never hardcoded. */
export function getSystemDatetime(timezone?: string, savedTimezone?: string) {
  const selected = selectAITimezone(savedTimezone, timezone);
  const tz = selected.timezone;
  const now = new Date();
  const fmt = new Intl.DateTimeFormat('zh-CN', {
    timeZone: tz,
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
    hour12: false, weekday: 'long',
  });
  const parts = Object.fromEntries(fmt.formatToParts(now).map(part => [part.type, part.value]));
  return {
    date: `${parts['year']}-${parts['month']}-${parts['day']}`,
    time: `${parts['hour']}:${parts['minute']}:${parts['second']}`,
    timezone: tz,
    weekday: parts['weekday'] ?? '',
    iso: now.toISOString(),
    timezoneSource: selected.source,
    localTimeKnown: selected.source !== 'fallback',
    ...(selected.source === 'fallback' ? { warning: '未获得有效用户时区；以下是 UTC，不是用户本地时间 / No valid user timezone; this is UTC, not local time' } : {}),
  };
}

type ToolRow = {
  slug: string; name: string; name_en: string | null; name_zh: string | null;
  description: string | null; description_en: string | null; description_zh: string | null;
  route: string | null; enabled: boolean; tool_type: string; category_id: string | null; sort_order: number;
};

/**
 * Read the real app catalog: enabled rows from the existing tools catalog through the
 * caller's RLS client, plus the read-only My Tools catalog (display-safe fields only).
 */
export async function listToolboxApps(client: SupabaseClient<Database>): Promise<ToolboxApp[]> {
  const [{ data: tools, error: toolsError }, { data: categories, error: categoriesError }] = await Promise.all([
    client.from('tools').select('slug,name,name_en,name_zh,description,description_en,description_zh,route,enabled,tool_type,category_id,sort_order').eq('enabled', true).order('sort_order'),
    client.from('tool_categories').select('id,slug,name,name_en,name_zh').eq('enabled', true),
  ]);
  if (toolsError || categoriesError) throw new Error('应用目录读取失败 / Could not read the app catalog');
  const categoryNames = new Map((categories ?? []).map(category => [category.id, category.name_zh ?? category.name_en ?? category.name]));
  const apps: ToolboxApp[] = registeredDesktopApps();
  const converterCategory = categories?.find(category => /convert|换算/i.test([category.slug, category.name, category.name_zh, category.name_en].join(' ')));
  const toolsApp = apps.find(app => app.app_id === 'tools');
  if (toolsApp && converterCategory) toolsApp.launchParams = { category: converterCategory.slug };
  for (const row of (tools ?? []) as ToolRow[]) {
    const route = row.route ?? `/app/tools/${row.slug}`;
    const resolution = resolveAppLaunch(route, 'https://lionetools.app');
    const existing = resolution.mode === 'window' ? apps.find(app => app.app_id === resolution.app) : undefined;
    if (existing) { existing.aliases.push(row.name, row.name_zh ?? '', row.name_en ?? ''); continue; }
    apps.push({
    app_id: resolution.mode === 'window' ? resolution.app : `tool:${row.slug}`,
    source: 'toolbox',
    name: row.name_zh ?? row.name,
    nameEn: row.name_en,
    aliases: [row.name, row.name_zh ?? '', row.name_en ?? '', ...catalogAppAliases(row.name_zh ?? row.name, row.name_en)].filter(Boolean),
    category: row.category_id ? categoryNames.get(row.category_id) ?? null : null,
    description: row.description_zh ?? row.description_en ?? row.description,
    route,
    status: resolution.mode === 'window' ? 'live' : 'pending',
    launch: resolution.mode === 'window' && resolution.app !== 'desktop' ? { source: 'tool', id: row.slug, appId: `tool:${row.slug}`, name: row.name_zh ?? row.name, icon: null, route, launchMode: 'window', windowApp: resolution.app } : null,
  }); }

  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const { data: pages, error: pageError } = await supabaseAdmin
    .from('user_data').select('id,user_id,fields').eq('kind', CMS_KINDS.page).eq('fields->>slug', 'tools')
    .not('fields->>import_batch_id', 'is', null).order('created_at').limit(1);
  if (pageError) throw new Error('我的工具目录读取失败 / Could not read the My Tools catalog');
  const page = pages?.[0];
  if (page) {
    const { data: rows, error } = await supabaseAdmin
      .from('user_data').select('id,kind,fields').eq('user_id', page.user_id)
      .in('kind', [CMS_KINDS.category, CMS_KINDS.item]).eq('fields->>page_id', page.id);
    if (error) throw new Error('我的工具目录读取失败 / Could not read the My Tools catalog');
    const catalog = toPublicCatalog(page, rows ?? []);
    const myCategories = new Map(catalog.categories.map(category => [category.id, category.title]));
    for (const item of catalog.items) {
      const group = catalog.items.some(child => child.parent_id === item.id);
      const resolved = resolveTool(item.link_url, item.external_url);
      const window = resolved.type === 'route' ? resolveAppLaunch(resolved.url, 'https://lionetools.app') : null;
      const runtime = !group && resolved.type === 'runtime';
      const supported = group || runtime || window?.mode === 'window';
      apps.push({
        app_id: `mytool:${item.id}`,
        sourceLink: item.link_url ?? item.external_url,
        ...(!supported ? { unavailableReason: resolved.type === 'pending' ? `${resolved.module}: ${resolved.reason}${resolved.detail ? ` — ${resolved.detail}` : ''}` : resolved.type === 'external' ? 'External website; not a desktop window' : 'No verified runtime entry' } : {}),
        source: 'my-tools',
        name: item.title,
        nameEn: null,
        aliases: item.subtitle ? [item.subtitle] : [],
        category: item.category_id ? myCategories.get(item.category_id) ?? null : null,
        description: item.description ?? item.subtitle,
        route: resolved.type === 'route' || resolved.type === 'external' ? resolved.url : '/my-tools',
        status: !supported ? 'pending' : item.status,
        launch: !supported || item.status !== 'live' ? null : window?.mode === 'window' ? { source: 'mytool', id: item.id, appId: `mytool:${item.id}`, name: item.title, icon: item.icon, route: window.route, launchMode: 'window', windowApp: window.app, selectionId: item.id } : { source: 'mytool', id: item.id, appId: `mytool:${item.id}`, name: item.title, icon: item.icon, route: '/my-tools', launchMode: 'mytool', windowApp: group ? 'my-tools' : `mytool:${item.id}`, selectionId: item.id, catalogGroup: group },
      });
    }
  }
  // Owner-isolated directory and common-software membership, never another app copy.
  const { data: auth } = await client.auth.getUser();
  const owner = auth.user?.id;
  if (!owner) throw new Error('Sign in first');
  const [publicSites, userSites, prefs, common] = await Promise.all([
    client.from('resources').select('id,name,url,description_en,description_zh').eq('is_enabled', true),
    client.from('user_resources').select('id,name,url,description_en,description_zh').eq('user_id', owner).eq('is_hidden', false),
    client.from('user_resource_prefs').select('resource_id,is_hidden').eq('user_id', owner),
    client.from('user_data').select('fields').eq('user_id', owner).eq('kind', COMMON_KIND),
  ]);
  if (publicSites.error || userSites.error || prefs.error || common.error) throw new Error('Website catalog unavailable');
  const hidden = new Set(prefs.data?.filter(row => row.is_hidden).map(row => row.resource_id));
  const commonSet = new Set(commonKeys(common.data ?? []));
  for (const [source, rows] of [['public', publicSites.data ?? []], ['user', userSites.data ?? []]] as const) {
    for (const row of rows) {
      if (source === 'public' && hidden.has(row.id)) continue;
      const key = `${source}:${row.id}`;
      const resolution = resolveAppLaunch(row.url, 'https://lionetools.app');
      apps.push({ app_id: `site:${key}`, source: 'website', name: row.name, nameEn: null, aliases: [], category: commonSet.has(key) ? '常用软件 · 网站大全' : '网站大全', description: row.description_zh ?? row.description_en, route: row.url, status: resolution.mode === 'external' ? 'external' : resolution.mode === 'window' ? 'live' : 'pending', launch: resolution.mode === 'window' && resolution.app !== 'desktop' ? { source: 'site', id: key, appId: `site:${key}`, name: row.name, icon: null, route: row.url, launchMode: 'window', windowApp: resolution.app } : null });
    }
  }
  return apps;
}

/** Keyword search over real catalog entries only; returns an empty list when nothing matches. */
export function searchToolboxApps(apps: ToolboxApp[], query: string): ToolboxApp[] {
  return searchRegisteredApps(apps, query);
}

/** Find one real app by exact or partial name match; null when it does not exist. */
export function getAppInformation(apps: ToolboxApp[], name: string): ToolboxApp | null {
  return findRegisteredApp(apps, name);
}

/** Build the read-only tool set for one authenticated chat request. */
export function createAITools(deps: { client: SupabaseClient<Database>; timezone?: string | undefined; savedTimezone?: string | undefined; requestId?: string }) {
  let cached: Promise<ToolboxApp[]> | null = null;
  const apps = () => (cached ??= listToolboxApps(deps.client));
  const execute = createToolExecutor(deps.requestId ?? 'untracked');
  return {
    get_system_datetime: tool({
      description: '获取当前真实日期、时间、时区和星期。用户询问现在几点、今天几号、星期几时必须调用此工具。',
      inputSchema: z.object({}),
      strict: true,
      execute: async () => execute('get_system_datetime', () => getSystemDatetime(deps.timezone, deps.savedTimezone)),
    }),
    list_available_apps: tool({
      description: '列出 LioneApps Toolbox 中真实可用的应用，包括全部工具目录和我的工具。',
      inputSchema: z.object({}),
      strict: true,
      execute: async () => execute('list_available_apps', async () => {
        const list = await apps();
        return { count: list.length, apps: list };
      }),
    }),
    search_toolbox_apps: tool({
      description: '按关键词搜索 Toolbox 真实应用（名称、分类、描述）。没有匹配时返回空列表，不要编造应用。',
      inputSchema: z.object({ query: z.string() }),
      strict: true,
      execute: async ({ query }) => execute('search_toolbox_apps', async () => {
        const matches = searchToolboxApps(await apps(), query);
        return { count: matches.length, matches };
      }),
    }),
    get_app_information: tool({
      description: '查询某个真实应用的名称、分类、描述和入口位置。应用不存在时返回 found=false。',
      inputSchema: z.object({ name: z.string() }),
      strict: true,
      execute: async ({ name }) => execute('get_app_information', async () => {
        const app = getAppInformation(await apps(), name);
        return app ? { found: true as const, app } : { found: false as const, message: `没有找到名为「${name}」的应用 / No app named "${name}" was found` };
      }),
    }),
    open_toolbox_app: tool({
      description: '仅在用户明确要求打开应用时使用。先查询真实目录确定唯一 app_id；parameters 必须为 null，或仅使用目录返回的 category。此工具由客户端验证并通过现有 AppLauncher 打开窗口；等待实际回执才能声称打开。不能打开任意 URL、外部网站、后台或未迁移模块。',
      inputSchema: openAppInput,
      outputSchema: z.object({ toolCallId: z.string(), appId: z.string(), result: z.string(), windowId: z.string().nullable() }),
      strict: true,
      // Deliberately no server execute: SDK client-tool result continues this request.
    }),
  };
}

export type AIToolSet = ReturnType<typeof createAITools>;
