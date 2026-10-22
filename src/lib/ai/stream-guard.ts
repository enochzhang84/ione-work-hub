import { normalizedAIError } from './errors';
export type TerminalAIEvent = { status: number; type: string; message: string; refusal: boolean };
export function terminalFromFrame(frame: string): TerminalAIEvent | null {
  const data = frame.split('\n').filter(line => line.startsWith('data:')).map(line => line.slice(5).trimStart()).join('\n');
  if (!data || data === '[DONE]') return null;
  let body: Record<string, unknown>;
  try { body = JSON.parse(data); } catch { return null; }
  const type = typeof body['type'] === 'string' ? body['type'] : '';
  const response = body['response'] && typeof body['response'] === 'object' ? body['response'] as Record<string, unknown> : {};
  const error = body['error'] && typeof body['error'] === 'object' ? body['error'] as Record<string, unknown> : response['error'] && typeof response['error'] === 'object' ? response['error'] as Record<string, unknown> : {};
  const output = Array.isArray(response['output']) ? response['output'] : [];
  const refused = type.includes('refusal') || output.some(item => item && typeof item === 'object' && Array.isArray(item.content) && item.content.some((part: { type?: string }) => part.type === 'refusal'));
  if (refused) return { status: 200, type: 'refusal', refusal: true, message: typeof body['delta'] === 'string' && body['delta'] ? body['delta'] : '模型拒绝了此次请求 / The model declined this request' };
  if (type === 'error' || type === 'response.failed') {
    const status = [error['status'], error['status_code'], body['status']].find(value => typeof value === 'number') ?? 500;
    const normalized = normalizedAIError(Number(status), String(error['type'] ?? body['code'] ?? type), String(error['code'] ?? body['code'] ?? ''));
    return { ...normalized, message: typeof error['message'] === 'string' ? error['message'] : typeof body['message'] === 'string' ? body['message'] : 'AI 回复中断 / AI reply interrupted', refusal: false };
  }
  return null;
}
export function guardAIStream(onTerminal: (event: TerminalAIEvent) => Promise<void> | void) {
  const decoder = new TextDecoder(); const encoder = new TextEncoder(); let pending = '';
  const emit = async (frame: string, controller: TransformStreamDefaultController<Uint8Array>) => {
    const terminal = terminalFromFrame(frame);
    if (terminal) { await onTerminal(terminal); throw new Error(terminal.message); }
    controller.enqueue(encoder.encode(frame + '\n\n'));
  };
  return new TransformStream<Uint8Array, Uint8Array>({
    async transform(chunk, controller) {
      pending = (pending + decoder.decode(chunk, { stream: true })).replace(/\r\n/g, '\n');
      let end = pending.indexOf('\n\n');
      while (end >= 0) { const frame = pending.slice(0, end); pending = pending.slice(end + 2); await emit(frame, controller); end = pending.indexOf('\n\n'); }
    },
    async flush(controller) { pending += decoder.decode(); if (pending.trim()) await emit(pending, controller); },
  });
}