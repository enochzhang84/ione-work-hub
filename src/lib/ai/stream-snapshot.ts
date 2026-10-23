import type { UIMessage } from 'ai';

type TextPart = { kind: 'text'; id: string; type: 'text' | 'reasoning'; text: string };
type ToolPart = { kind: 'tool'; toolCallId: string; toolName: string; input: unknown; output?: unknown };

/** Minimal fallback snapshot of the exact UI text/reasoning/tool bytes delivered to this consumer. */
export function createAIStreamSnapshot() {
  const decoder = new TextDecoder();
  let pending = '';
  let messageId = '';
  const parts: (TextPart | ToolPart | { kind: 'step' })[] = [];
  return {
    record(chunk: Uint8Array) {
      pending = (pending + decoder.decode(chunk, { stream: true })).replace(/\r\n/g, '\n');
      let end = pending.indexOf('\n\n');
      while (end >= 0) {
        const frame = pending.slice(0, end);
        pending = pending.slice(end + 2);
        const data = frame.split('\n').filter(line => line.startsWith('data:')).map(line => line.slice(5).trimStart()).join('\n');
        try {
          const event = JSON.parse(data) as { type?: string; id?: string; messageId?: string; delta?: string; toolCallId?: string; toolName?: string; input?: unknown; output?: unknown };
          if (event.type === 'start' && event.messageId) messageId = event.messageId;
          if (event.type === 'start-step') parts.push({ kind: 'step' });
          if ((event.type === 'text-start' || event.type === 'reasoning-start') && event.id) {
            parts.push({ kind: 'text', id: event.id, type: event.type === 'text-start' ? 'text' : 'reasoning', text: '' });
          }
          if ((event.type === 'text-delta' || event.type === 'reasoning-delta') && typeof event.delta === 'string') {
            const part = parts.find(part => part.kind === 'text' && part.id === event.id);
            if (part && part.kind === 'text') part.text += event.delta;
          }
          if (event.type === 'tool-input-available' && event.toolCallId && event.toolName) {
            parts.push({ kind: 'tool', toolCallId: event.toolCallId, toolName: event.toolName, input: event.input });
          }
          if (event.type === 'tool-output-available' && event.toolCallId) {
            const part = parts.find(part => part.kind === 'tool' && part.toolCallId === event.toolCallId);
            if (part && part.kind === 'tool') part.output = event.output;
          }
        } catch { /* Comments and [DONE] are not message data. */ }
        end = pending.indexOf('\n\n');
      }
    },
    message(): UIMessage | null {
      const visible: Record<string, unknown>[] = [];
      for (const part of parts) {
        if (part.kind === 'text') {
          if (part.text) visible.push({ type: part.type, text: part.text });
        } else if (part.kind === 'step') {
          visible.push({ type: 'step-start' });
        } else {
          visible.push({
            type: `tool-${part.toolName}`,
            toolCallId: part.toolCallId,
            state: part.output === undefined ? 'input-available' : 'output-available',
            input: part.input,
            ...(part.output === undefined ? {} : { output: part.output }),
          });
        }
      }
      return messageId && visible.some(part => part['type'] !== 'step-start') ? { id: messageId, role: 'assistant', parts: visible as UIMessage['parts'] } : null;
    },
  };
}