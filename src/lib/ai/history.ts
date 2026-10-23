import type { UIMessage } from 'ai';

/** Keep completed pairs and SDK step boundaries, repairing only old marker-less replay in memory. */
export function replayAIHistory(parts: UIMessage['parts']): UIMessage['parts'] {
  const completed = parts.filter(part => {
    if (part.type === 'dynamic-tool' || part.type.startsWith('tool-')) {
      return 'state' in part && ['output-available', 'output-error', 'output-denied'].includes(part.state);
    }
    return part.type === 'step-start' || part.type === 'text' || part.type === 'reasoning';
  });
  if (completed.some(part => part.type === 'step-start')) return completed;
  const replay: UIMessage['parts'] = [];
  let toolBlock = false;
  for (const part of completed) {
    const isTool = part.type === 'dynamic-tool' || part.type.startsWith('tool-');
    if (toolBlock && !isTool) { replay.push({ type: 'step-start' }); toolBlock = false; }
    replay.push(part);
    if (isTool) toolBlock = true;
  }
  return replay;
}

/** Preserve converter boundaries along with visible output; no database backfill is needed. */
export function persistedAIResponse(parts: UIMessage['parts']): UIMessage['parts'] {
  return parts.filter(part => part.type === 'text' || part.type === 'reasoning' || part.type === 'step-start' || part.type === 'dynamic-tool' || part.type.startsWith('tool-'));
}