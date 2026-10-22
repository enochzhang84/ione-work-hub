import type { UIMessage } from 'ai';

/** Minimal fallback snapshot of the exact UI text/reasoning bytes delivered to this consumer. */
export function createAIStreamSnapshot() {
  const decoder = new TextDecoder();
  let pending = '';
  let messageId = '';
  const parts: { id: string; type: 'text' | 'reasoning'; text: string }[] = [];
  return {
    record(chunk: Uint8Array) {
      pending = (pending + decoder.decode(chunk, { stream: true })).replace(/\r\n/g, '\n');
      let end = pending.indexOf('\n\n');
      while (end >= 0) {
        const frame = pending.slice(0, end);
        pending = pending.slice(end + 2);
        const data = frame.split('\n').filter(line => line.startsWith('data:')).map(line => line.slice(5).trimStart()).join('\n');
        try {
          const event = JSON.parse(data) as { type?: string; id?: string; messageId?: string; delta?: string };
          if (event.type === 'start' && event.messageId) messageId = event.messageId;
          if ((event.type === 'text-start' || event.type === 'reasoning-start') && event.id) {
            parts.push({ id: event.id, type: event.type === 'text-start' ? 'text' : 'reasoning', text: '' });
          }
          if ((event.type === 'text-delta' || event.type === 'reasoning-delta') && typeof event.delta === 'string') {
            const part = parts.find(part => part.id === event.id);
            if (part) part.text += event.delta;
          }
        } catch { /* Comments and [DONE] are not message data. */ }
        end = pending.indexOf('\n\n');
      }
    },
    message(): UIMessage | null {
      const visible = parts.filter(part => part.text).map(({ type, text }) => ({ type, text }));
      return messageId && visible.length ? { id: messageId, role: 'assistant', parts: visible } : null;
    },
  };
}