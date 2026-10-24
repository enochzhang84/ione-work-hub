import { expect, test } from 'bun:test';
import { getSystemDatetime, resolveTimezone, searchToolboxApps, getAppInformation, createAITools, type ToolboxApp } from '../src/lib/ai/tools';
import { chatRequestSchema } from '../src/lib/ai/policy';
import { createAIStreamSnapshot } from '../src/lib/ai/stream-snapshot';

const apps: ToolboxApp[] = [
  { app_id: 'tool:unit-converter', aliases: [], launch: null, source: 'toolbox', name: '单位换算', nameEn: 'Unit Converter', category: '计算', description: '长度、面积、重量换算', route: '/app/tools/unit-converter', status: 'live' },
  { app_id: 'mytool:bible', aliases: [], launch: null, source: 'my-tools', name: '和合本圣经', nameEn: null, category: '阅读', description: null, route: null, status: 'live' },
];

test('system datetime is generated dynamically from the runtime clock', () => {
  const first = getSystemDatetime('Asia/Shanghai');
  const second = getSystemDatetime('Asia/Shanghai');
  expect(first.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  expect(first.time).toMatch(/^\d{2}:\d{2}:\d{2}$/);
  expect(first.weekday).toMatch(/^星期/);
  expect(first.timezone).toBe('Asia/Shanghai');
  expect(Math.abs(new Date(second.iso).getTime() - Date.now())).toBeLessThan(5000);
});

test('invalid or missing timezone falls back to UTC', () => {
  expect(resolveTimezone(undefined)).toBe('UTC');
  expect(resolveTimezone('Not/AZone')).toBe('UTC');
  expect(resolveTimezone('')).toBe('UTC');
  expect(resolveTimezone('America/Los_Angeles')).toBe('America/Los_Angeles');
});

test('app search returns only real catalog entries and never invents matches', () => {
  expect(searchToolboxApps(apps, '换算').map(app => app.name)).toEqual(['单位换算']);
  expect(searchToolboxApps(apps, 'unit').map(app => app.name)).toEqual(['单位换算']);
  expect(searchToolboxApps(apps, '不存在的软件')).toEqual([]);
  expect(searchToolboxApps(apps, '')).toEqual([]);
});

test('app information finds real apps by Chinese or English name and reports missing ones', () => {
  expect(getAppInformation(apps, '和合本圣经')?.source).toBe('my-tools');
  expect(getAppInformation(apps, 'Unit Converter')?.name).toBe('单位换算');
  expect(getAppInformation(apps, 'Photoshop')).toBeNull();
});

test('tool registry allows the approved client launch only, without server writes or commands', () => {
  const tools = createAITools({ client: {} as never });
  expect(Object.keys(tools).sort()).toEqual(['get_app_information', 'get_system_datetime', 'list_available_apps', 'open_toolbox_app', 'search_toolbox_apps']);
  expect(tools.open_toolbox_app.execute).toBeUndefined();
  for (const name of Object.keys(tools)) {
    expect(name).not.toMatch(/write|delete|remove|update|create|exec|run|sql|command/i);
  }
});

test('datetime tool executes without arguments and returns real fields', async () => {
  const tools = createAITools({ client: {} as never, timezone: 'Asia/Shanghai' });
  const execute = tools.get_system_datetime.execute;
  if (!execute) throw new Error('Clock executor missing');
  const result = await execute({}, { toolCallId: 't', messages: [], abortSignal: new AbortController().signal });
  expect(result).toMatchObject({ timezone: 'Asia/Shanghai' });
});

test('chat request schema accepts an optional client timezone and rejects oversized ones', () => {
  const base = { conversationId: '00000000-0000-4000-8000-000000000000', messages: [{ id: 'x', role: 'user', parts: [{ type: 'text', text: 'hi' }] }] };
  expect(chatRequestSchema.safeParse(base).success).toBe(true);
  expect(chatRequestSchema.safeParse({ ...base, clientTimezone: 'Asia/Shanghai' }).success).toBe(true);
  expect(chatRequestSchema.safeParse({ ...base, clientTimezone: 'x'.repeat(65) }).success).toBe(false);
});

test('cancel fallback snapshot retains delivered tool calls with inputs and outputs', () => {
  const snapshot = createAIStreamSnapshot();
  const e = new TextEncoder();
  snapshot.record(e.encode('data: {"type":"start","messageId":"m1"}\n\ndata: {"type":"tool-input-available","toolCallId":"c1","toolName":"get_system_datetime","input":{}}\n\ndata: {"type":"tool-output-available","toolCallId":"c1","output":{"time":"10:00:00"}}\n\ndata: {"type":"text-start","id":"t"}\n\ndata: {"type":"text-delta","id":"t","delta":"现在十点"}\n\n'));
  expect(snapshot.message()).toEqual({
    id: 'm1', role: 'assistant',
    parts: [
      { type: 'tool-get_system_datetime', toolCallId: 'c1', state: 'output-available', input: {}, output: { time: '10:00:00' } },
      { type: 'text', text: '现在十点' },
    ],
  });
});

test('cancel fallback marks tool calls without a delivered output as input-available', () => {
  const snapshot = createAIStreamSnapshot();
  snapshot.record(new TextEncoder().encode('data: {"type":"start","messageId":"m2"}\n\ndata: {"type":"tool-input-available","toolCallId":"c2","toolName":"search_toolbox_apps","input":{"query":"换算"}}\n\n'));
  expect(snapshot.message()?.parts).toEqual([{ type: 'tool-search_toolbox_apps', toolCallId: 'c2', state: 'input-available', input: { query: '换算' } }]);
});
