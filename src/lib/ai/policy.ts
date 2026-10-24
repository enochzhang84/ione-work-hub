import { z } from 'zod';
import { launchReceipt } from './app-registry';
export const AI_MODEL = 'openai/gpt-6-astra';
export const AI_SETTINGS_KIND = 'workspace.ai.settings';
export const conversationId = z.string().uuid();
const userChatRequest = z.object({
  conversationId,
  messages: z.array(z.object({ id: z.string().min(1), role: z.literal('user'), parts: z.array(z.object({ type: z.literal('text'), text: z.string() })).min(1) })).length(1),
  clientTimezone: z.string().max(64).optional(),
});
export const chatRequestSchema = z.union([userChatRequest, z.object({
  conversationId,
  clientTimezone: z.string().max(64).optional(),
  continuation: z.object({ messageId: z.string().min(1).max(200), receipts: z.array(launchReceipt).min(1).max(10) }).strict(),
}).strict()]);
export function aiFailure(status: number, type = '') {
  if (status === 401) return 'configuration' as const;
  if (status === 402 || (status === 403 && ['credit_limit_reached', 'ai_disabled', 'workspace_ai_disabled'].includes(type))) return 'paused' as const;
  if (status === 403) return 'denied' as const;
  if (status === 404) return 'unavailable' as const;
  return null;
}
export function canUseAssistant(userId: string | undefined, ownerId: string) { return !!userId && userId === ownerId; }
export function searchInvokesAI(mode: 'search' | 'ai', explicitSend: boolean) { return mode === 'ai' && explicitSend; }
export type FutureAITool = {
  id: 'search-apps' | 'open-app' | 'search-files' | 'read-selected-file' | 'convert' | 'private-drive';
  effect: 'read' | 'write' | 'delete' | 'external-send';
  requiresConfirmation: boolean;
  schema: z.ZodType;
};
// Specification only. No handlers, tools or generated-code execution are registered in phase one.
export const FUTURE_TOOL_REGISTRY: readonly FutureAITool[] = [];