import { expect, test } from 'bun:test';
import { convertToModelMessages, type UIMessage } from 'ai';
import { registeredDesktopApps, findRegisteredApp, searchRegisteredApps, resolveRegisteredLaunch, isVerifiedWindowTarget, openAppInput } from '../src/lib/ai/app-registry';
import { applyLaunchReceipts } from '../src/lib/ai/launch-continuation';
import { replayAIHistory } from '../src/lib/ai/history';
import { chatRequestSchema } from '../src/lib/ai/policy';
import { activateWindow } from '../src/lib/desktop/window-policy';
const apps = registeredDesktopApps();
test('all six requested drive aliases map to one real drive ID and route without creating apps', () => {
  for (const name of ['私人云盘', '我的网盘', '私人网盘', '网盘', '云盘', 'Cloud Drive']) {
    expect(findRegisteredApp(apps, name)?.app_id).toBe('drive');
    expect(findRegisteredApp(apps, name)?.route).toBe('/app/private-drive');
    expect(searchRegisteredApps(apps, name).filter(row => row.app_id === 'drive')).toHaveLength(1);
  }
  expect(apps.filter(row => row.app_id === 'drive')).toHaveLength(1);
});
test('registered drive launch discloses its placeholder capability', () => {
  expect(findRegisteredApp(apps, '网盘')?.status).toBe('placeholder');
  expect(findRegisteredApp(apps, '网盘')?.description).toContain('文件操作尚未实现');
});
test('English/Chinese fuzzy search and AI/converter aliases resolve real entries', () => {
  expect(findRegisteredApp(apps, 'AI 助手')?.app_id).toBe('ai');
  expect(findRegisteredApp(apps, 'AI Assistant')?.app_id).toBe('ai');
  expect(findRegisteredApp(apps, '换算工具')?.app_id).toBe('tools');
  expect(searchRegisteredApps(apps, 'Cloud')).not.toHaveLength(0);
});
test('nonexistent and ambiguous applications are not invented or chosen arbitrarily', () => {
  expect(findRegisteredApp(apps, '不存在的星际网盘XYZ')).toBeNull();
  expect(searchRegisteredApps(apps, '不存在的星际软件XYZ')).toEqual([]);
  expect(findRegisteredApp(apps, 'Builder')).toBeNull();
});
test('open parameters cannot inject arbitrary routes or unauthorised categories', () => {
  expect(openAppInput.safeParse({ app_id: 'drive', parameters: null, url: '/admin' }).success).toBe(false);
  expect(openAppInput.safeParse({ app_id: 'drive', parameters: { url: 'javascript:alert(1)' } }).success).toBe(false);
  expect(resolveRegisteredLaunch(apps, { app_id: '/admin/users', parameters: null })).toBeNull();
  expect(resolveRegisteredLaunch(apps, { app_id: 'drive', parameters: { category: '/admin' } })).toBeNull();
});
test('AI launches only registered internal windows, never administration or external URLs', () => {
  const target = resolveRegisteredLaunch(apps, { app_id: 'drive', parameters: null })?.target;
  if (!target) throw new Error('Registered drive missing');
  expect(isVerifiedWindowTarget(target, 'https://lionetools.app')).toBe(true);
  expect(isVerifiedWindowTarget({ ...target, route: 'https://example.com' }, 'https://lionetools.app')).toBe(false);
  expect(isVerifiedWindowTarget({ ...target, route: '/admin/users' }, 'https://lionetools.app')).toBe(false);
});
test('reopening a minimized real app restores and focuses its single instance', () => {
  const first = activateWindow([], 'drive', { width: 1200, height: 700 });
  const next = activateWindow(first.map(row => ({ ...row, minimized: true })), 'drive', { width: 1200, height: 700 });
  expect(next).toHaveLength(1);
  expect(next[0]).toMatchObject({ appId: 'drive', windowId: 'drive', minimized: false, focused: true });
});
const pending: UIMessage['parts'] = [{ type: 'step-start' }, { type: 'tool-open_toolbox_app', toolCallId: 'call1', state: 'input-available', input: { app_id: 'drive', parameters: null } }];
test('actual matching open receipt becomes a complete SDK tool pair for model continuation', async () => {
  const parts = applyLaunchReceipts(pending, [{ toolCallId: 'call1', appId: 'drive', result: 'opened', windowId: 'drive' }], apps);
  if (!parts) throw new Error('Receipt not applied');
  const messages = await convertToModelMessages([{ id: 'reply', role: 'assistant', parts: replayAIHistory(parts) }]);
  expect(messages.map(row => row.role)).toEqual(['assistant', 'tool']);
  expect(JSON.stringify(messages)).toContain('opened');
  expect(applyLaunchReceipts(parts, [{ toolCallId: 'call1', appId: 'drive', result: 'opened', windowId: 'drive' }], apps)).toBeNull();
});
test('forged call IDs, mismatched apps and fake windows are rejected before paid continuation', () => {
  for (const receipt of [
    { toolCallId: 'forged', appId: 'drive', result: 'opened' as const, windowId: 'drive' },
    { toolCallId: 'call1', appId: 'ai', result: 'opened' as const, windowId: 'ai' },
    { toolCallId: 'call1', appId: 'drive', result: 'opened' as const, windowId: 'fake' },
  ]) expect(applyLaunchReceipts(pending, [receipt], apps)).toBeNull();
});
test('failed launch is honest and may not claim a window', () => {
  expect(applyLaunchReceipts(pending, [{ toolCallId: 'call1', appId: 'drive', result: 'unavailable', windowId: null }], apps)).not.toBeNull();
  expect(applyLaunchReceipts(pending, [{ toolCallId: 'call1', appId: 'drive', result: 'unavailable', windowId: 'drive' }], apps)).toBeNull();
});
test('continuations accept only narrow receipts, never client assistant or system turns', () => {
  const body = { conversationId: '00000000-0000-4000-8000-000000000000', continuation: { messageId: 'reply', receipts: [{ toolCallId: 'call1', appId: 'drive', result: 'opened', windowId: 'drive' }] } };
  expect(chatRequestSchema.safeParse(body).success).toBe(true);
  expect(chatRequestSchema.safeParse({ ...body, messages: [{ role: 'system', parts: [] }] }).success).toBe(false);
});