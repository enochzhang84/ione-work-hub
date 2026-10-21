import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database, Json } from '@/integrations/supabase/types';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { ensureAdmin } from './admin-access';
import { CMS_KINDS } from './cms-policy';

type Context = { supabase: SupabaseClient<Database>; userId: string };
const uuid = z.string().uuid();
const status = z.enum(['developing', 'live', 'paused', 'hidden']);
const pageSchema = z.object({ id: uuid.optional(), title: z.string().min(1).max(120), slug: z.string().regex(/^[a-z0-9-]+$/).max(80), page_type: z.literal('tools').default('tools') });
const categorySchema = z.object({ id: uuid.optional(), page_id: uuid, title: z.string().min(1).max(120), description: z.string().max(500).nullable().optional(), icon: z.string().max(20).nullable().optional(), sort_order: z.number().int().default(0), is_visible: z.boolean().default(true), status: status.default('developing') });
const itemSchema = z.object({
  id: uuid.optional(), page_id: uuid, category_id: uuid.nullable().optional(), parent_id: uuid.nullable().optional(),
  slug: z.string().regex(/^[a-z0-9-]+$/).max(80), title: z.string().min(1).max(160), page_title: z.string().nullable().optional(), subtitle: z.string().nullable().optional(), icon: z.string().max(20).nullable().optional(), description: z.string().max(500).nullable().optional(),
  content: z.string().nullable().optional(), html_content: z.string().nullable().optional(), image_url: z.string().max(6_000_000).nullable().optional(), video_url: z.string().nullable().optional(), link_url: z.string().nullable().optional(), external_url: z.string().nullable().optional(), internal_url: z.string().nullable().optional(), button_text: z.string().nullable().optional(), button_url: z.string().nullable().optional(), sort_order: z.number().int().default(0), is_visible: z.boolean().default(true), status: status.default('developing'),
});
export type MyToolsPage = z.infer<typeof pageSchema> & { id: string };
export type MyToolsCategory = z.infer<typeof categorySchema> & { id: string };
export type MyToolsItem = z.infer<typeof itemSchema> & { id: string };

async function owned(context: Context, id: string, kind: string) {
  const { data, error } = await context.supabase.from('user_data').select('id,fields').eq('user_id', context.userId).eq('kind', kind).eq('id', id).maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) throw new Error('Record not found in your My Tools workspace');
  return data;
}
async function list<T>(context: Context, kind: string, pageId?: string): Promise<T[]> {
  await ensureAdmin(context);
  let query = context.supabase.from('user_data').select('id,fields').eq('user_id', context.userId).eq('kind', kind).order('created_at');
  if (pageId) { await owned(context, pageId, CMS_KINDS.page); query = query.eq('fields->>page_id', pageId); }
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return (data ?? []).map(row => ({ ...(typeof row.fields === 'object' && row.fields !== null ? row.fields : {}), id: row.id })) as T[];
}
async function save(context: Context, kind: string, input: { id?: string | undefined; title: string; [key: string]: unknown }) {
  await ensureAdmin(context);
  const { id, ...fields } = input;
  if (typeof fields['page_id'] === 'string') await owned(context, fields['page_id'], CMS_KINDS.page);
  if (typeof fields['category_id'] === 'string') {
    const category = await owned(context, fields['category_id'], CMS_KINDS.category);
    if (typeof category.fields !== 'object' || !category.fields || Array.isArray(category.fields) || category.fields['page_id'] !== fields['page_id']) throw new Error('Category belongs to a different page');
  }
  if (typeof fields['parent_id'] === 'string') {
    if (fields['parent_id'] === id) throw new Error('A tool cannot be its own parent');
    const parent = await owned(context, fields['parent_id'], CMS_KINDS.item);
    if (typeof parent.fields !== 'object' || !parent.fields || Array.isArray(parent.fields) || parent.fields['page_id'] !== fields['page_id'] || parent.fields['parent_id']) throw new Error('Invalid parent tool');
  }
  if (id) {
    await owned(context, id, kind);
    const { error } = await context.supabase.from('user_data').update({ title: input.title, fields: fields as Json }).eq('id', id).eq('user_id', context.userId).eq('kind', kind);
    if (error) throw new Error(error.message);
    return { id };
  }
  const { data, error } = await context.supabase.from('user_data').insert({ user_id: context.userId, kind, title: input.title, fields: fields as Json }).select('id').single();
  if (error) throw new Error(error.message);
  return { id: data.id };
}
async function remove(context: Context, id: string, kind: string) {
  await ensureAdmin(context);
  await owned(context, id, kind);
  if (kind !== CMS_KINDS.page) {
    const key = kind === CMS_KINDS.category ? 'category_id' : 'parent_id';
    const { error } = await context.supabase.from('user_data').delete().eq('user_id', context.userId).eq('kind', CMS_KINDS.item).eq(`fields->>${key}`, id);
    if (error) throw new Error(error.message);
  }
  const { error } = await context.supabase.from('user_data').delete().eq('id', id).eq('user_id', context.userId).eq('kind', kind);
  if (error) throw new Error(error.message);
  return { ok: true };
}

export const adminListPages = createServerFn({ method: 'GET' }).middleware([requireSupabaseAuth]).handler(({ context }) => list<MyToolsPage>(context, CMS_KINDS.page));
export const adminCreatePage = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(input => pageSchema.parse(input)).handler(({ context, data }) => save(context, CMS_KINDS.page, data));
export const adminListCategories = createServerFn({ method: 'GET' }).middleware([requireSupabaseAuth]).inputValidator((input: { page_id: string }) => z.object({ page_id: uuid }).parse(input)).handler(({ context, data }) => list<MyToolsCategory>(context, CMS_KINDS.category, data.page_id));
export const adminListItems = createServerFn({ method: 'GET' }).middleware([requireSupabaseAuth]).inputValidator((input: { page_id: string }) => z.object({ page_id: uuid }).parse(input)).handler(({ context, data }) => list<MyToolsItem>(context, CMS_KINDS.item, data.page_id));
export const adminUpsertCategory = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(input => categorySchema.parse(input)).handler(({ context, data }) => save(context, CMS_KINDS.category, data));
export const adminUpsertItem = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(input => itemSchema.parse(input)).handler(({ context, data }) => save(context, CMS_KINDS.item, data));
export const adminDeleteCategory = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator((input: { id: string }) => z.object({ id: uuid }).parse(input)).handler(({ context, data }) => remove(context, data.id, CMS_KINDS.category));
export const adminDeleteItem = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator((input: { id: string }) => z.object({ id: uuid }).parse(input)).handler(({ context, data }) => remove(context, data.id, CMS_KINDS.item));