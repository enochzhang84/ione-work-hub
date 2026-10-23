import { tool } from 'ai';
import { z } from 'zod';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';
import { CMS_KINDS } from '@/lib/my-tools/cms-policy';
import { toPublicCatalog } from '@/lib/my-tools/catalog-policy';
import { selectAITimezone, validAITimezone } from './timezone';
import { createToolExecutor } from './tool-diagnostics';

/**
 * Read-only AI tool registry (V1.6-A3).
 * Every tool is server-executed, zod-validated and read-only: no writes, no deletes,
 * no arbitrary JavaScript/SQL/system command execution.
 */

export type ToolboxApp = {
  source: 'toolbox' | 'my-tools';
  name: string;
  nameEn: string | null;
  category: string | null;
  description: string | null;
  route: string | null;
  status: string;
};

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
    client.from('tool_categories').select('id,name,name_en,name_zh').eq('enabled', true),
  ]);
  if (toolsError || categoriesError) throw new Error('应用目录读取失败 / Could not read the app catalog');
  const categoryNames = new Map((categories ?? []).map(category => [category.id, category.name_zh ?? category.name_en ?? category.name]));
  const apps: ToolboxApp[] = ((tools ?? []) as ToolRow[]).map(row => ({
    source: 'toolbox',
    name: row.name_zh ?? row.name,
    nameEn: row.name_en,
    category: row.category_id ? categoryNames.get(row.category_id) ?? null : null,
    description: row.description_zh ?? row.description_en ?? row.description,
    route: row.route ?? `/app/tools/${row.slug}`,
    status: 'live',
  }));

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
      apps.push({
        source: 'my-tools',
        name: item.title,
        nameEn: null,
        category: item.category_id ? myCategories.get(item.category_id) ?? null : null,
        description: item.description ?? item.subtitle,
        route: item.link_url ?? item.external_url,
        status: item.status,
      });
    }
  }
  return apps;
}

const normalize = (value: string) => value.trim().toLowerCase();

/** Keyword search over real catalog entries only; returns an empty list when nothing matches. */
export function searchToolboxApps(apps: ToolboxApp[], query: string): ToolboxApp[] {
  const needle = normalize(query);
  if (!needle) return [];
  return apps.filter(app =>
    [app.name, app.nameEn ?? '', app.category ?? '', app.description ?? ''].some(field => normalize(field).includes(needle)),
  );
}

/** Find one real app by exact or partial name match; null when it does not exist. */
export function getAppInformation(apps: ToolboxApp[], name: string): ToolboxApp | null {
  const needle = normalize(name);
  if (!needle) return null;
  return apps.find(app => normalize(app.name) === needle || (app.nameEn !== null && normalize(app.nameEn) === needle))
    ?? apps.find(app => normalize(app.name).includes(needle) || (app.nameEn !== null && normalize(app.nameEn).includes(needle)))
    ?? null;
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
      inputSchema: z.object({ query: z.string().min(1).max(80) }),
      strict: true,
      execute: async ({ query }) => execute('search_toolbox_apps', async () => {
        const matches = searchToolboxApps(await apps(), query);
        return { count: matches.length, matches };
      }),
    }),
    get_app_information: tool({
      description: '查询某个真实应用的名称、分类、描述和入口位置。应用不存在时返回 found=false。',
      inputSchema: z.object({ name: z.string().min(1).max(80) }),
      strict: true,
      execute: async ({ name }) => execute('get_app_information', async () => {
        const app = getAppInformation(await apps(), name);
        return app ? { found: true as const, app } : { found: false as const, message: `没有找到名为「${name}」的应用 / No app named "${name}" was found` };
      }),
    }),
  };
}

export type AIToolSet = ReturnType<typeof createAITools>;
