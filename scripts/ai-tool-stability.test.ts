import { expect, test, setSystemTime } from 'bun:test';
import { convertToModelMessages, type UIMessage } from 'ai';
import { selectAITimezone, requiresCurrentDatetime, datetimeToolChoice } from '../src/lib/ai/timezone';
import { getSystemDatetime } from '../src/lib/ai/tools';
import { createToolExecutor, writeAIDiagnostic, type AIDiagnostic } from '../src/lib/ai/tool-diagnostics';
import { replayAIHistory, persistedAIResponse } from '../src/lib/ai/history';
import { createAIStreamSnapshot } from '../src/lib/ai/stream-snapshot';

test('a saved valid IANA timezone takes priority over the browser timezone', () => {
  expect(selectAITimezone('Asia/Shanghai', 'America/Los_Angeles')).toEqual({ timezone: 'Asia/Shanghai', source: 'saved' });
});
test('invalid saved timezone falls back to valid browser IANA timezone', () => {
  expect(selectAITimezone('invalid', 'America/Los_Angeles')).toEqual({ timezone: 'America/Los_Angeles', source: 'browser' });
});
test('missing timezone returns explicitly nonlocal UTC', () => {
  expect(getSystemDatetime()).toMatchObject({ timezone: 'UTC', timezoneSource: 'fallback', localTimeKnown: false });
  expect(getSystemDatetime().warning).toContain('不是用户本地时间');
});
test('real runtime clock renders LA date and time without treating UTC as local', () => {
  try {
    setSystemTime(new Date('2026-10-24T02:00:00Z'));
    expect(getSystemDatetime('America/Los_Angeles')).toMatchObject({ date: '2026-10-23', time: '19:00:00', weekday: '星期五', timezone: 'America/Los_Angeles', localTimeKnown: true });
  } finally { setSystemTime(); }
});
test('each of five consecutive clock requests requires fresh tool execution, not history reuse', () => {
  for (const query of ['现在几点了？', '再告诉我现在的时间。', '现在的时间？', '请告诉我当前时间', '你可以看看系统的时间。']) {
    expect(requiresCurrentDatetime(query)).toBe(true);
    expect(datetimeToolChoice(requiresCurrentDatetime(query), 0)).toEqual({ type: 'tool', toolName: 'get_system_datetime' });
  }
});
test('weekday questions invoke the clock while ordinary chat is not forced', () => {
  expect(requiresCurrentDatetime('今天星期几？')).toBe(true);
  expect(requiresCurrentDatetime('What time is it now?')).toBe(true);
  expect(requiresCurrentDatetime('请解释时间复杂度')).toBe(false);
  expect(datetimeToolChoice(false, 0)).toBe('auto');
});
test('clock continuation returns to auto so the executed result can become an answer', () => {
  expect(datetimeToolChoice(true, 1)).toBe('auto');
  expect(datetimeToolChoice(true, 4)).toBe('auto');
});
test('clock execution failure returns a clear safe error and records failure duration', async () => {
  const logs: AIDiagnostic[] = [];
  const execute = createToolExecutor('request', event => logs.push(event));
  const result = await execute('get_system_datetime', () => { throw new Error('private-token-and-chat'); });
  expect(result).toMatchObject({ error_type: 'datetime_unavailable' });
  expect(JSON.stringify(result)).not.toContain('private-token-and-chat');
  expect(logs[0]).toMatchObject({ tool: 'get_system_datetime', success: false, error_type: 'datetime_unavailable', model: 'openai/gpt-6-astra' });
  expect(logs[0]?.duration_ms).toBeGreaterThanOrEqual(0);
});
test('all four tools share the same executor and log no private result', async () => {
  const logs: AIDiagnostic[] = [];
  const execute = createToolExecutor('request', event => logs.push(event));
  for (const name of ['get_system_datetime', 'list_available_apps', 'search_toolbox_apps', 'get_app_information'] as const) {
    expect(await execute(name, () => ({ privateContent: 'do-not-log' }))).toEqual({ privateContent: 'do-not-log' });
  }
  expect(logs).toHaveLength(4);
  expect(logs.every(event => event.success === true)).toBe(true);
  expect(JSON.stringify(logs)).not.toContain('do-not-log');
});
test('logger projects only allowlisted metadata even if accidental private fields are supplied', () => {
  const lines: string[] = [];
  const original = console.info;
  try {
    console.info = (...values) => { lines.push(values.join(' ')); };
    const extended = { event: 'request' as const, request_id: 'req', model: 'openai/gpt-6-astra', apiKey: 'secret-value', input: 'private-chat' };
    writeAIDiagnostic(extended);
  } finally { console.info = original; }
  expect(lines.join('')).not.toContain('secret-value');
  expect(lines.join('')).not.toContain('private-chat');
  expect(lines.join('')).toContain('req');
});

const completedTool: UIMessage['parts'][number] = { type: 'tool-get_system_datetime', toolCallId: 'call-clock', state: 'output-available', input: {}, output: { time: '16:00:00' } };
test('legacy marker-less tool history replays result before final assistant text without rewriting rows', async () => {
  const parts: UIMessage['parts'] = [completedTool, { type: 'text', text: '16:00:00' }];
  const messages = await convertToModelMessages([{ id: 'reply', role: 'assistant', parts: replayAIHistory(parts) }]);
  expect(messages.map(message => message.role)).toEqual(['assistant', 'tool', 'assistant']);
  expect(parts).toHaveLength(2);
});
test('new reply persistence retains actual SDK step boundaries for tool result replay', async () => {
  const parts = persistedAIResponse([{ type: 'step-start' }, completedTool, { type: 'step-start' }, { type: 'text', text: 'answer' }]);
  expect(parts.filter(part => part.type === 'step-start')).toHaveLength(2);
  expect((await convertToModelMessages([{ id: 'reply', role: 'assistant', parts: replayAIHistory(parts) }])).map(message => message.role)).toEqual(['assistant', 'tool', 'assistant']);
});
test('stopped incomplete tool calls are not replayed as unmatched function calls', async () => {
  const parts: UIMessage['parts'] = [{ type: 'tool-get_system_datetime', toolCallId: 'pending', state: 'input-available', input: {} }, { type: 'text', text: 'partial' }];
  const messages = await convertToModelMessages([{ id: 'reply', role: 'assistant', parts: replayAIHistory(parts) }]);
  expect(messages).toHaveLength(1);
  expect(messages[0]?.content).toEqual([{ type: 'text', text: 'partial' }]);
});
test('cancellation snapshot retains delivered step boundaries without creating empty replies', () => {
  const snapshot = createAIStreamSnapshot();
  const encode = new TextEncoder();
  snapshot.record(encode.encode('data: {"type":"start","messageId":"reply"}\n\ndata: {"type":"start-step"}\n\n'));
  expect(snapshot.message()).toBeNull();
  snapshot.record(encode.encode('data: {"type":"text-start","id":"t"}\n\ndata: {"type":"text-delta","id":"t","delta":"partial"}\n\n'));
  expect(snapshot.message()?.parts).toEqual([{ type: 'step-start' }, { type: 'text', text: 'partial' }]);
});