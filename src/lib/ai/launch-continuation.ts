import type { UIMessage } from 'ai';
import { openAppInput, type LaunchReceipt, type ToolboxApp, resolveRegisteredLaunch } from './app-registry';

export function pendingAppCalls(parts: UIMessage['parts']) {
  return parts.filter(part => part.type === 'tool-open_toolbox_app' && 'state' in part && part.state === 'input-available');
}
/** A fresh explicit user turn cancels unconfirmed old opens; hydration never launches them. */
export function abandonPendingLaunches(parts: UIMessage['parts']): UIMessage['parts'] {
  return parts.map(part => part.type === 'tool-open_toolbox_app' && 'state' in part && part.state === 'input-available'
    ? { ...part, state: 'output-available', output: { result: 'unavailable', windowId: null, reason: 'Launch was not confirmed before a new user request. Do not claim it opened.' } } as UIMessage['parts'][number]
    : part);
}
/** The continuation snapshot contains only newly delivered bytes, not earlier confirmed calls. */
export function preserveContinuationSnapshot(previous: UIMessage | null, partial: UIMessage): UIMessage {
  return previous?.id === partial.id ? { ...partial, parts: [...previous.parts, ...partial.parts] } : partial;
}
/** Apply only receipts bound to calls actually emitted and persisted by the server. */
export function applyLaunchReceipts(parts: UIMessage['parts'], receipts: LaunchReceipt[], apps: ToolboxApp[]): UIMessage['parts'] | null {
  const pending = pendingAppCalls(parts);
  if (!pending.length || pending.length !== receipts.length || new Set(receipts.map(row => row.toolCallId)).size !== receipts.length) return null;
  const replacements = new Map<string, UIMessage['parts'][number]>();
  for (const part of pending) {
    if (!('input' in part) || !('toolCallId' in part)) return null;
    const input = openAppInput.safeParse(part.input);
    const receipt = receipts.find(row => row.toolCallId === part.toolCallId);
    if (!input.success || !receipt || receipt.appId !== input.data.app_id) return null;
    const resolved = resolveRegisteredLaunch(apps, input.data);
    if (receipt.result !== 'unavailable' && (!resolved || receipt.windowId !== resolved.target.windowApp)) return null;
    if (receipt.result === 'unavailable' && receipt.windowId !== null) return null;
    replacements.set(part.toolCallId, { ...part, state: 'output-available', output: {
      app_id: receipt.appId, result: receipt.result, windowId: receipt.windowId,
      name: resolved?.app.name ?? null, status: resolved?.app.status ?? 'unavailable',
      description: resolved?.app.description ?? null,
      evidence: 'client-window-manager-receipt',
    } } as UIMessage['parts'][number]);
  }
  return parts.map(part => 'toolCallId' in part ? replacements.get(part.toolCallId) ?? part : part);
}