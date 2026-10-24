import { createServerFn } from '@tanstack/react-start';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { z } from 'zod';
import { conversationId } from './policy';
import { openAppInput, resolveRegisteredLaunch } from './app-registry';

/** Resolve only a currently owned, persisted pending model call. Never accept a client route. */
export const resolveAILaunch = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ conversationId, messageId: z.string().min(1).max(200), toolCallId: z.string().min(1).max(200) }).strict().parse(input))
  .handler(async ({ data, context }) => {
    const { data: row, error } = await context.supabase.from('ai_messages').select('parts,status').eq('user_id', context.userId).eq('conversation_id', data.conversationId).eq('sdk_id', data.messageId).eq('role', 'assistant').maybeSingle();
    if (error || !row || row.status !== 'completed' || !Array.isArray(row.parts)) return null;
    const { data: latest, error: latestError } = await context.supabase.from('ai_messages').select('sdk_id').eq('user_id', context.userId).eq('conversation_id', data.conversationId).order('created_at', { ascending: false }).order('id', { ascending: false }).limit(1).maybeSingle();
    if (latestError || latest?.sdk_id !== data.messageId) return null;
    const part = row.parts.find(part => part && typeof part === 'object' && !Array.isArray(part) && part['type'] === 'tool-open_toolbox_app' && part['toolCallId'] === data.toolCallId && part['state'] === 'input-available');
    if (!part || typeof part !== 'object' || Array.isArray(part)) return null;
    const input = openAppInput.safeParse(part['input']); if (!input.success) return null;
    const { listToolboxApps } = await import('./tools');
    return resolveRegisteredLaunch(await listToolboxApps(context.supabase), input.data);
  });