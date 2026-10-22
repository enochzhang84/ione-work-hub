import type { InterruptedAIStatus } from './lifecycle';

export function cancellableAIResponse(body: ReadableStream<Uint8Array>, controller: AbortController, finalize: (status: InterruptedAIStatus) => Promise<void> = async () => {}, onChunk: (chunk: Uint8Array) => void = () => {}) {
  const reader = body.getReader();
  return new ReadableStream<Uint8Array>({
    async pull(output) {
      try {
        const next = await reader.read();
        if (next.done) { await finalize(controller.signal.aborted ? 'stopped' : 'failed'); output.close(); }
        else { onChunk(next.value); output.enqueue(next.value); }
      } catch (error) {
        const status = controller.signal.aborted ? 'stopped' : 'failed';
        controller.abort();
        try { await finalize(status); } finally { output.error(error); }
      }
    },
    async cancel(reason) { controller.abort(reason); try { await reader.cancel(reason); } finally { await finalize('stopped'); } },
  });
}