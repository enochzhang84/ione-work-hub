import { Chat, useChat } from '@ai-sdk/react';
import { DefaultChatTransport, lastAssistantMessageIsCompleteWithToolCalls, type UIMessage } from 'ai';
import { createContext, useContext, useEffect, useRef, useState, useCallback, type ReactNode } from 'react';
import { useNavigate, useRouterState } from '@tanstack/react-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { useSession } from './use-auth';
import { supabase } from '@/integrations/supabase/client';
import { changeAIConversation, createAIConversation, getAISettings, listAIConversations, readAIConversation, saveAISettings } from '@/lib/ai/conversations.functions';
import { AI_MODEL, conversationId } from '@/lib/ai/policy';
import { toast } from 'sonner';
import { resolveAILaunch } from '@/lib/ai/launch.functions';
import { openAppInput, type LaunchReceipt, type AppLaunchResult } from '@/lib/ai/app-registry';
import { pendingAppCalls } from '@/lib/ai/launch-continuation';
import type { DockTarget } from '@/lib/desktop/dock-policy';

type Conversation = { id: string; title: string; model: string; updated_at: string };
type Value = ReturnType<typeof useAssistantState>;
const AIContext = createContext<Value | null>(null);
export function useAIAssistant() { const value = useContext(AIContext); if (!value) throw new Error('AI assistant provider missing'); return value; }
export function AIAssistantProvider({ children }: { children: ReactNode }) {
  const { data: session } = useSession();
  return <AccountAIProvider key={session?.user.id ?? 'signed-out'}>{children}</AccountAIProvider>;
}
function AccountAIProvider({ children }: { children: ReactNode }) { const state = useAssistantState(); return <AIContext.Provider value={state}>{children}</AIContext.Provider>; }
function useAssistantState() {
  const { data: session } = useSession(); const owner = session?.user.id; const navigate = useNavigate(); const qc = useQueryClient();
  const location = useRouterState({ select: s => ({ pathname: s.location.pathname, searchStr: s.location.searchStr }) });
  const requestedId = location.pathname.match(/^\/app\/ai\/([^/]+)$/)?.[1] ?? new URLSearchParams(location.searchStr).get('aiConversation');
  const list = useServerFn(listAIConversations); const read = useServerFn(readAIConversation); const create = useServerFn(createAIConversation); const change = useServerFn(changeAIConversation); const settingsFn = useServerFn(getAISettings); const saveSettings = useServerFn(saveAISettings);
  const histories = useQuery({ queryKey: ['ai-conversations', owner], queryFn: () => list(), enabled: !!owner, retry: false });
  const settings = useQuery({ queryKey: ['ai-settings', owner], queryFn: () => settingsFn(), enabled: !!owner, retry: false });
  const [active, setActive] = useState<Conversation | null>(null); const [loading, setLoading] = useState(false); const [problem, setProblem] = useState<string | null>(null); const [lastUsage, setLastUsage] = useState<unknown>(null);
  const [chatInstance, setChatInstance] = useState(() => new Chat<UIMessage>({ id: 'inactive', messages: [] }));
  const current = useRef(chatInstance); current.current = chatInstance;
  const inProgress = useRef(false); const selecting = useRef<string | null>(null); const loadGeneration = useRef(0);
  const resolveLaunch = useServerFn(resolveAILaunch);
  const appLauncher = useRef<((target: DockTarget) => Promise<AppLaunchResult>) | null>(null);
  const attachAppLauncher = useCallback((handler: (target: DockTarget) => Promise<AppLaunchResult>) => {
    appLauncher.current = handler;
    return () => { if (appLauncher.current === handler) appLauncher.current = null; };
  }, []);
  const handledLaunches = useRef(new Set<string>());
  const receiptBatches = useRef(new Map<string, { receipts: LaunchReceipt[]; submitted: boolean }>());
  const requestRunIds = useRef(new Map<string, string>());
  const mounted = useRef(true);
  const launchEpoch = useRef(0);
  const [launching, setLaunching] = useState(false);
  const routeSelection = useRef(requestedId); routeSelection.current = requestedId;
  const makeChat = (id: string, messages: UIMessage[]) => new Chat<UIMessage>({ id, messages,
    sendAutomaticallyWhen: ({ messages: turns }) => {
      const batch = receiptBatches.current.get(`${id}:${turns.at(-1)?.id}`);
      return Boolean(batch?.receipts.length && !batch.submitted) && lastAssistantMessageIsCompleteWithToolCalls({ messages: turns });
    },
    transport: new DefaultChatTransport({ api: '/api/chat', body: { conversationId: id }, prepareSendMessagesRequest: ({messages: turns}) => {
      const last = turns.at(-1);
      const common = { conversationId: id, clientTimezone: Intl.DateTimeFormat().resolvedOptions().timeZone };
      if (last?.role === 'assistant') {
        const batch = receiptBatches.current.get(`${id}:${last.id}`);
        if (!batch || batch.submitted) throw new Error('启动回执已发送 / Launch receipt already submitted');
        batch.submitted = true;
        return { body: { ...common, continuation: { messageId: last.id, receipts: batch.receipts } } };
      }
      return { body: { ...common, messages: turns.slice(-1).map(m => ({...m, parts: m.parts.filter(p => p.type === 'text')})) } };
    }, fetch: async (input, init) => {
    const { data } = await supabase.auth.getSession();
    if (!data.session) throw new Error('请先登录 / Sign in first');
    const headers = new Headers(init?.headers); headers.set('Authorization', `Bearer ${data.session.access_token}`);
    const continuationRunId = receiptBatches.current.get(`${id}:${current.current.messages.at(-1)?.id}`)?.submitted ? requestRunIds.current.get(id) : undefined;
    if (continuationRunId) headers.set('X-Lovable-AIG-Run-ID', continuationRunId);
    const response = await fetch(input, { ...init, headers });
    const runId = response.headers.get('X-Lovable-AIG-Run-ID');
    if (runId) requestRunIds.current.set(id, runId);
    if (!response.ok) throw new Error(await response.text());
    return response;
  } }), onError: error => { setProblem(error.message); void qc.invalidateQueries({ queryKey: ['ai-settings', owner] }); }, onFinish: async ({message,isAbort,isError}) => {
    const originChat = current.current;
    const epoch = launchEpoch.current;
    const stillCurrent = () => mounted.current && current.current === originChat && originChat.id === id && launchEpoch.current === epoch;
    const pending = pendingAppCalls(message.parts);
    if (pending.length && stillCurrent()) setLaunching(true);
    void histories.refetch(); void settings.refetch();
    if(isAbort || isError) { if(stillCurrent()){originChat.messages=originChat.messages.map(row=>row.id===message.id?{...row,metadata:{status:isAbort?'stopped':'failed'}}:row);setLaunching(false);}return; }
    try {
      const result = await read({data:id});
      if (!stillCurrent()) return;
      setLastUsage(result.messages.filter(m=>m.usage).at(-1)?.usage??null);
      if(message.parts.length&&!result.messages.some(row=>row.sdk_id===message.id)) { setProblem('AI 回复未保存 / AI reply was not saved'); return; }
      // Wait for end-of-stream persistence before resolving an app. Reload never replays a launch.
      const batch = { receipts: [] as LaunchReceipt[], submitted: false };
      if (pending.length) receiptBatches.current.set(`${id}:${message.id}`, batch);
      for (const part of pending) {
        if (!('toolCallId' in part) || !('input' in part) || !stillCurrent()) continue;
        const key = `${id}:${part.toolCallId}`;
        if (handledLaunches.current.has(key)) continue;
        handledLaunches.current.add(key);
        const input = openAppInput.safeParse(part.input);
        if (!input.success) { setProblem('应用启动参数无效 / Invalid app launch input'); continue; }
        let outcome: AppLaunchResult = { result: 'unavailable', windowId: null };
        try {
          const resolved = await resolveLaunch({ data: { conversationId: id, messageId: message.id, toolCallId: part.toolCallId } });
          if (!stillCurrent()) return;
          if (resolved && appLauncher.current) outcome = await appLauncher.current(resolved.target);
        } catch { /* Return an actual failed attempt, not an invented success. */ }
        if (!stillCurrent()) return;
        const receipt = { toolCallId: part.toolCallId, appId: input.data.app_id, ...outcome };
        batch.receipts.push(receipt);
        void originChat.addToolOutput({ tool: 'open_toolbox_app', toolCallId: part.toolCallId, output: receipt });
      }
    } catch { if (stillCurrent()) setProblem('AI 回复保存状态未确认 / Could not verify AI reply persistence'); }
    finally { if (stillCurrent()) setLaunching(false); }
  } });
  const chat = useChat({ chat: chatInstance });
  const busy = launching || chat.status === 'submitted' || chat.status === 'streaming';
  const go = (id: string) => {
    if (/^\/app\/?$/.test(location.pathname)) void navigate({ to: '/app', search: { ...Object.fromEntries(new URLSearchParams(location.searchStr)), aiConversation: id } });
    else void navigate({ to: '/app/ai/$conversationId', params: { conversationId: id } });
  };
  const load = async (id: string, navigateTo = true) => {
    if (busy || selecting.current === id) return;
    if (!conversationId.safeParse(id).success) { setProblem('私人会话地址无效 / Invalid private conversation address'); return; }
    if (active?.id === id) { if (navigateTo) go(id); return; }
    selecting.current = id; setLoading(true); setProblem(null);
    const generation = ++loadGeneration.current;
    try { const result = await read({ data: id }); if (generation !== loadGeneration.current || (!navigateTo && routeSelection.current !== id)) return;
      const messages = result.messages.map(m => ({ id: m.sdk_id, role: m.role as 'user' | 'assistant', parts: Array.isArray(m.parts) ? m.parts as UIMessage['parts'] : [], metadata: { status: m.status } }));
      setLastUsage(result.messages.filter(m => m.usage).at(-1)?.usage ?? null);
      const next = makeChat(id, messages); current.current = next; setChatInstance(next); setActive(result.conversation); if (navigateTo) go(id);
    } catch (error) { if(generation===loadGeneration.current)setProblem(error instanceof Error ? error.message : '会话读取失败 / Could not load conversation'); }
    finally { if (generation === loadGeneration.current) { selecting.current = null; setLoading(false); } }
  };
  useEffect(() => { if (requestedId && requestedId !== active?.id && owner) void load(requestedId, false); }, [requestedId, owner]);
  const newConversation = async () => {
    if (!owner || busy || loading) return null;
    loadGeneration.current++; selecting.current = null;
    setLoading(true); setProblem(null);
    try { const conversation = await create(); const next = makeChat(conversation.id, []); current.current = next; setChatInstance(next); setActive(conversation); go(conversation.id); await histories.refetch(); return next; }
    catch (error) { setProblem(error instanceof Error ? error.message : '会话创建失败 / Could not create conversation'); return null; }
    finally { setLoading(false); }
  };
  const ensure = async () => { if (active || loading || !owner || requestedId) return; if (histories.data?.[0]) await load(histories.data[0].id); };
  const send = async (text: string) => {
    if (!text.trim() || busy || loading || inProgress.current || ['submitted', 'streaming'].includes(current.current.status)) return;
    if(selecting.current || (requestedId && requestedId !== active?.id)){setProblem('请等待此私人会话读取完成 / Wait for this private conversation to load');return;}
    if (settings.data?.state && settings.data.state.status !== 'ready') { setProblem(settings.data.state.reason); return; }
    inProgress.current = true; setProblem(null); chat.clearError();
    try { const target = active ? current.current : await newConversation(); if (!target) return; await target.sendMessage({ text: text.trim() }); }
    finally { inProgress.current = false; }
  };
  const edit = async (id: string, action: 'rename' | 'clear' | 'delete', title?: string) => {
    if (busy || loading) return;
    try { await change({ data: { id, action, ...(title ? { title } : {}) } });
      if (id === active?.id && action === 'clear') chat.setMessages([]);
      if (id === active?.id && action === 'delete') { loadGeneration.current++; selecting.current=null;setActive(null); setChatInstance(new Chat<UIMessage>({ id: 'inactive', messages: [] })); if (/^\/app\/?$/.test(location.pathname)) {const search=new URLSearchParams(location.searchStr);search.delete('aiConversation');void navigate({ to: '/app', search: Object.fromEntries(search) });} else void navigate({ to: '/app/ai' }); }
      if (id === active?.id && action === 'rename' && title) setActive({ ...active, title });
      await histories.refetch();
    } catch (error) { setProblem(error instanceof Error ? error.message : '更改未保存 / Change not saved'); }
  };
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; launchEpoch.current++; void current.current.stop(); }; }, []);
  return { ...chat, attachAppLauncher, active, histories, settings, loading, busy, problem, lastUsage, send, newConversation, select: load, ensure, edit, stop: () => { launchEpoch.current++; setLaunching(false); void chat.stop(); }, setStream: async (stream: boolean) => { try { await saveSettings({ data: { stream } }); await settings.refetch(); } catch (error) { toast.error(error instanceof Error ? error.message : 'AI settings not saved'); } }, model: AI_MODEL };
}