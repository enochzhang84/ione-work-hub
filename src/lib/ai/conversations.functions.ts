import { createServerFn } from '@tanstack/react-start';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { z } from 'zod';
import { AI_MODEL, AI_SETTINGS_KIND, conversationId } from './policy';

export const listAIConversations = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { data, error } = await context.supabase.from('ai_conversations').select('id,title,model,updated_at').eq('user_id', context.userId).order('updated_at', { ascending: false });
  if (error) throw new Error('私人 AI 历史读取失败 / Could not load private AI history');
  return data ?? [];
});
export const createAIConversation = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { data, error } = await context.supabase.from('ai_conversations').insert({ user_id: context.userId, model: AI_MODEL }).select('id,title,model,updated_at').single();
  if (error) throw new Error('创建会话失败 / Could not create conversation');
  return data;
});
export const readAIConversation = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator((input: unknown) => conversationId.parse(input)).handler(async ({ data: id, context }) => {
  const { data: conversation, error } = await context.supabase.from('ai_conversations').select('id,title,model,updated_at').eq('id', id).eq('user_id', context.userId).maybeSingle();
  if (error || !conversation) throw new Error('此私人会话不可访问 / Private conversation unavailable');
  const { data: messages, error: messageError } = await context.supabase.from('ai_messages').select('sdk_id,role,parts,status,usage,created_at').eq('conversation_id', id).eq('user_id', context.userId).order('created_at').order('id');
  if (messageError) throw new Error('会话内容读取失败 / Could not load conversation');
  return { conversation, messages: messages ?? [] };
});
export const changeAIConversation = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator((input: unknown) => z.object({ id: conversationId, action: z.enum(['rename', 'delete', 'clear']), title: z.string().trim().min(1).max(120).optional() }).parse(input)).handler(async ({ data, context }) => {
  const { data: owner, error: ownerError } = await context.supabase.from('ai_conversations').select('id').eq('id', data.id).eq('user_id', context.userId).maybeSingle();
  if (ownerError || !owner) throw new Error('此私人会话不可访问 / Private conversation unavailable');
  if (data.action === 'rename' && !data.title) throw new Error('请输入名称 / Name required');
  const result = await context.supabase.rpc('change_ai_conversation', { p_conversation: data.id, p_action: data.action, ...(data.title ? { p_title: data.title } : {}) });
  if (result.error) throw new Error(result.error.message.includes('generating') ? '此会话正在生成，请先停止当前请求 / This conversation is generating; stop it first' : '会话更改未保存 / Conversation change was not saved');
  return { ok: true };
});
export const getAISettings = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { data, error } = await context.supabase.from('user_data').select('fields').eq('user_id', context.userId).eq('kind', AI_SETTINGS_KIND).limit(1).maybeSingle();
  if (error) throw new Error('AI 设置读取失败 / Could not read AI settings');
  const fields = data?.fields && typeof data.fields === 'object' && !Array.isArray(data.fields) ? data.fields : {};
  const { data: state, error: stateError } = await context.supabase.from('ai_service_state').select('status,http_status,reason,error_type,updated_at').eq('id', 'assistant').maybeSingle();
  if (stateError) throw new Error('AI 服务状态读取失败 / Could not read AI service state');
  return { stream: fields['stream'] !== false, defaultModel: AI_MODEL, state };
});
export const saveAISettings = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator((input: unknown) => z.object({ stream: z.boolean() }).parse(input)).handler(async ({ data, context }) => {
  const { data: old, error: readError } = await context.supabase.from('user_data').select('id,fields').eq('user_id', context.userId).eq('kind', AI_SETTINGS_KIND).limit(1).maybeSingle();
  if (readError) throw new Error('AI 设置读取失败 / Could not read AI settings');
  const fields = { ...(old?.fields && typeof old.fields === 'object' && !Array.isArray(old.fields) ? old.fields : {}), stream: data.stream, defaultModel: AI_MODEL };
  const { error } = old ? await context.supabase.from('user_data').update({ fields }).eq('id', old.id).eq('user_id', context.userId).eq('kind', AI_SETTINGS_KIND)
    : await context.supabase.from('user_data').insert({ user_id: context.userId, kind: AI_SETTINGS_KIND, title: 'AI settings', fields });
  if (error) throw new Error('AI 设置未保存 / AI settings were not saved');
  return { ok: true };
});