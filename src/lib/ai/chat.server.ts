import { convertToModelMessages, type UIMessage } from 'ai';
import { authenticateAIRequest } from './request-auth.server';
import { AI_MODEL, AI_SETTINGS_KIND, aiFailure, chatRequestSchema } from './policy';
import { createResponsesCall } from './responses.ts';
import { getLovableAiGatewayResponseHeaders } from './run-id.ts';
import type { Json } from '@/integrations/supabase/types';
import { sharedAIError } from './errors';
import { cancellableAIResponse } from './cancellation';
import { createAIFinalizer, type InterruptedAIStatus } from './lifecycle';
import { createAIStreamSnapshot } from './stream-snapshot';
import { AI_SYSTEM_PROMPT } from './system-prompt';
import { createAITools } from './tools';
import { replayAIHistory, persistedAIResponse } from './history';
import { requiresCurrentDatetime } from './timezone';
import { writeAIDiagnostic } from './tool-diagnostics';
import { applyLaunchReceipts, pendingAppCalls, abandonPendingLaunches, preserveContinuationSnapshot } from './launch-continuation';
import { listToolboxApps } from './tools';

export async function handleAIChat(request: Request, config: { url: string | undefined; key: string | undefined; aiKey: string | undefined }) {
  const controller = new AbortController();
  const signal = AbortSignal.any([request.signal, controller.signal]);
  let handedOff = false;
  let release = async () => {};
  let markInterrupted: (status: InterruptedAIStatus) => Promise<void> = async () => {};
  const snapshot = createAIStreamSnapshot();
  const finalize = createAIFinalizer(status => markInterrupted(status), () => release());
  try {
    const { client, userId } = await authenticateAIRequest(request, config.url, config.key);
    if (!config.aiKey) return new Response('AI 服务尚未配置 / AI service is not configured', { status: 401 });
    const raw = await request.text();
    if (raw.length > 200_000) return new Response('会话过长，请新建对话 / Conversation too large; start a new conversation', { status: 400 });
    const parsed = chatRequestSchema.safeParse(JSON.parse(raw));
    if (!parsed.success) return new Response('无效的聊天请求 / Invalid chat request', { status: 400 });
    const { conversationId, clientTimezone } = parsed.data;
    const continuation = 'continuation' in parsed.data ? parsed.data.continuation : null;
    const submitted = 'messages' in parsed.data ? parsed.data.messages.at(-1) : null;
    if (!continuation && (!submitted || !submitted.parts.some(p => p.text.trim()))) return new Response('请输入问题 / Question required', { status: 400 });
    const { data: owner, error: ownerError } = await client.from('ai_conversations').select('id,title').eq('id', conversationId).eq('user_id', userId).maybeSingle();
    if (ownerError || !owner) return new Response('无法访问此私人会话 / Private conversation unavailable', { status: 403 });
    const requestId = crypto.randomUUID();
    writeAIDiagnostic({ event: 'request', request_id: requestId, model: AI_MODEL });
    // Existing owner-scoped preferences are read only; no timezone is inferred from language or city.
    const { data: preferences, error: preferenceError } = await client.from('user_data').select('fields').eq('user_id', userId).eq('kind', AI_SETTINGS_KIND).limit(1).maybeSingle();
    if (preferenceError) return new Response('AI 时区设置读取失败 / Could not read AI timezone settings', { status: 503 });
    const fields = preferences?.fields && typeof preferences.fields === 'object' && !Array.isArray(preferences.fields) ? preferences.fields : {};
    const savedTimezone = typeof fields['timezone'] === 'string' ? fields['timezone'] : undefined;
    const { data: state, error: stateError } = await client.from('ai_service_state').select('status,http_status,reason').eq('id', 'assistant').maybeSingle();
    if (stateError) return new Response('AI 状态读取失败 / AI service status unavailable', { status: 503 });
    if (state && state.status !== 'ready') return new Response(state.reason ?? 'AI 服务已暂停 / AI service paused', { status: state.http_status ?? 503 });
    const token = crypto.randomUUID();
    const { data: claimed, error: claimError } = await client.rpc('claim_ai_generation', { p_conversation: conversationId, p_token: token });
    if (claimError) return new Response('会话状态读取失败 / Could not claim conversation', { status: 500 });
    if (!claimed) return new Response('此会话正在生成，请先停止当前请求 / This conversation is already generating; stop the current request first', { status: 409 });
    release = async () => { const {error} = await client.rpc('release_ai_generation', { p_conversation: conversationId, p_token: token }); if (error) throw new Error('会话状态未保存 / Conversation state was not saved'); };
    const { data: saved, error: savedError } = await client.from('ai_messages').select('sdk_id,role,parts,status').eq('user_id', userId).eq('conversation_id', conversationId).order('created_at').order('id');
    if (savedError) return new Response('会话读取失败 / Could not read conversation', { status: 500 });
    if (submitted && saved?.some(row => row.sdk_id === submitted.id)) return new Response('此问题已经发送，请发送新问题 / This question was already sent', { status: 409 });
    // Context comes from owner-scoped storage, never client-supplied assistant/system turns.
    const messages: UIMessage[] = (saved ?? []).filter(row => row.status !== 'failed').map(row => ({ id: row.sdk_id, role: row.role as 'user' | 'assistant', parts: Array.isArray(row.parts) ? row.parts as UIMessage['parts'] : [] }));
    const previousUser = [...messages].reverse().find(message => message.role === 'user');
    const latest = submitted ?? previousUser;
    if (!latest) return new Response('启动会话无效 / Invalid launch conversation', { status: 400 });
    if (continuation) {
      const response = messages.at(-1);
      const row = saved?.at(-1);
      if (!response || response.role !== 'assistant' || response.id !== continuation.messageId || row?.status !== 'completed') return new Response('启动回执已失效 / Stale launch receipt', { status: 409 });
      const parts = applyLaunchReceipts(response.parts, continuation.receipts, await listToolboxApps(client));
      if (!parts) return new Response('启动回执无效 / Invalid launch receipt', { status: 400 });
      const { error } = await client.from('ai_messages').update({ parts: JSON.parse(JSON.stringify(parts)) as Json }).eq('conversation_id', conversationId).eq('user_id', userId).eq('sdk_id', response.id);
      if (error) return new Response('启动回执未保存 / Launch receipt not saved', { status: 500 });
      response.parts = parts;
    } else {
      for (const previous of messages) {
        if (!pendingAppCalls(previous.parts).length) continue;
        previous.parts = abandonPendingLaunches(previous.parts);
        const { error } = await client.from('ai_messages').update({ parts: JSON.parse(JSON.stringify(previous.parts)) as Json }).eq('conversation_id', conversationId).eq('user_id', userId).eq('sdk_id', previous.id);
        if (error) return new Response('先前启动状态未保存 / Previous launch status not saved', { status: 500 });
      }
      messages.push(latest);
    }
    const modelMessages = await convertToModelMessages(messages.map(message => ({ ...message, parts: replayAIHistory(message.parts) })), { ignoreIncompleteToolCalls: true });
    const continuedMessage = continuation ? messages.at(-1) ?? null : null;
    const { error: insertError } = continuation ? { error: null } : await client.from('ai_messages').insert({ conversation_id: conversationId, user_id: userId, sdk_id: latest.id, role: 'user', parts: latest.parts as Json });
    if (insertError) return new Response('问题未保存，未调用 AI / Question not saved; AI was not called', { status: 500 });
    markInterrupted = async status => {
      const { error } = continuation ? { error: null } : await client.from('ai_messages').update({ status }).eq('conversation_id', conversationId).eq('sdk_id', latest.id).eq('user_id', userId);
      if (error) throw new Error('问题状态未保存 / Question status not saved');
      const partial = snapshot.message();
      if (partial) {
        const merged = preserveContinuationSnapshot(continuedMessage, partial);
        const { error: partialError } = await client.from('ai_messages').upsert({ conversation_id: conversationId, user_id: userId, sdk_id: partial.id, role: 'assistant', parts: JSON.parse(JSON.stringify(merged.parts)) as Json, status }, { onConflict: 'conversation_id,sdk_id' });
        if (partialError) throw new Error('AI 部分回复未保存 / Partial AI reply was not saved');
      }
    };
    const latestText = latest.parts.filter(part => part.type === 'text').map(part => part.text).join('\n');
    const { error: titleError } = await client.from('ai_conversations').update({ updated_at: new Date().toISOString(), ...(!continuation && owner.title === '新对话' ? { title: latestText.slice(0, 60) } : {}) }).eq('id', conversationId).eq('user_id', userId);
    if (titleError) { const {error}=continuation?{error:null}:await client.from('ai_messages').update({status:'failed'}).eq('conversation_id',conversationId).eq('sdk_id',latest.id).eq('user_id',userId);return new Response(error?'会话状态保存失败，未调用 AI / Could not save status; AI was not called':'问题已保存，但会话更新失败，未调用 AI / Question saved, conversation update failed; AI was not called',{status:500}); }
    let safeError = 'AI 回复中断 / AI reply interrupted';
    const persistFailure=async(status:number,type:string)=>{
      const failure=aiFailure(status,type);if(!failure)return;
      const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
      const safe = sharedAIError(status, type);
      const {error}=await supabaseAdmin.from('ai_service_state').upsert({id:'assistant',status:failure,http_status:status,reason:safe.message,error_type:safe.type,updated_at:new Date().toISOString()});
      if(error)throw new Error('无法保存 AI 暂停状态 / Could not persist AI paused state');
    };
    const call = createResponsesCall(request, { apiKey: config.aiKey, baseURL: 'https://ai.gateway.lovable.dev/v1', model: AI_MODEL }, modelMessages,
      AI_SYSTEM_PROMPT,async event=>{safeError=event.message;if(!event.refusal)await persistFailure(event.status,event.type);}, signal, createAITools({ client, timezone: clientTimezone, savedTimezone, requestId }), { requestId, requireDatetime: !continuation && requiresCurrentDatetime(latestText) });
    const response = call.result.toUIMessageStreamResponse({
      originalMessages: messages,
      generateMessageId: () => crypto.randomUUID(),
      sendReasoning: true,
      onError: error => error instanceof Error && /未保存|not saved/.test(error.message) ? error.message : safeError,
      onEnd: async ({ responseMessage, isAborted, isCancelled, outcome }) => {
        await finalize(signal.aborted || isAborted || isCancelled ? 'stopped' : 'failed', async () => {
        const {data: current, error: currentError} = await client.from('ai_conversations').select('id').eq('id',conversationId).eq('user_id',userId).eq('generation_token',token).maybeSingle();
        if(currentError || !current) throw new Error('AI 回复未保存 / AI reply was not saved');
        const status = signal.aborted || isAborted || isCancelled ? 'stopped' : outcome.status === 'completed' ? 'completed' : 'failed';
        if(!responseMessage.parts.length){const {error}=continuation?{error:null}:await client.from('ai_messages').update({status:status==='completed'?'failed':status}).eq('conversation_id',conversationId).eq('sdk_id',latest.id).eq('user_id',userId);if(error)throw new Error('问题状态未保存 / Question status not saved');return;}
        const parts = persistedAIResponse(responseMessage.parts);
        const usage = status === 'completed' ? call.getUsage() : null;
        const { error } = await client.from('ai_messages').upsert({ conversation_id: conversationId, user_id: userId, sdk_id: responseMessage.id, role: 'assistant', parts: JSON.parse(JSON.stringify(parts)) as Json, status, usage: usage ? JSON.parse(JSON.stringify(usage)) as Json : null }, { onConflict: 'conversation_id,sdk_id' });
        if (error) throw new Error('AI 回复未保存 / AI reply was not saved');
        const { error: updateError } = await client.from('ai_conversations').update({ updated_at: new Date().toISOString() }).eq('id', conversationId).eq('user_id', userId);
        if (updateError) throw new Error('会话时间未保存 / Conversation update was not saved');
        });
      },
    });
    // Await only the provider's initial headers, never result.response (which buffers until completion).
    const upstream = await call.upstream;
    if (upstream.status >= 400) {
      controller.abort();
      safeError = upstream.message ?? `AI service error (${upstream.status})`;
      const failure = aiFailure(upstream.status, upstream.type);
      if (failure) await persistFailure(upstream.status,upstream.type??'');
      const {error:failedError}=continuation?{error:null}:await client.from('ai_messages').update({ status: 'failed' }).eq('conversation_id', conversationId).eq('sdk_id', latest.id).eq('user_id', userId);
      if(failedError)return new Response('问题状态保存失败 / Could not save question status',{status:500});
      return new Response(safeError, { status: upstream.status, headers: getLovableAiGatewayResponseHeaders(upstream.headers) });
    }
    const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
    const {error:readyError}=await supabaseAdmin.from('ai_service_state').upsert({id:'assistant',status:'ready',http_status:200,reason:null,error_type:null,updated_at:new Date().toISOString()},{onConflict:'id',ignoreDuplicates:true});
    if(readyError){controller.abort();return new Response('AI 状态保存失败 / AI state could not be saved',{status:500});}
    const headers = getLovableAiGatewayResponseHeaders(upstream.headers, response.headers);
    headers.set('Cache-Control', 'no-cache, no-transform');
    handedOff = true;
    if (!response.body) { handedOff = false; throw new Error('AI 回复流不可用'); }
    return new Response(cancellableAIResponse(response.body, controller, finalize, snapshot.record), { status: response.status, headers });
  } catch (error) {
    controller.abort();
    if (error instanceof Response) return error;
    if (request.signal.aborted) return new Response(null, { status: 499 });
    return new Response(error instanceof SyntaxError ? '无效请求 / Invalid request' : 'AI 请求失败，未自动重试 / AI request failed; not retried', { status: error instanceof SyntaxError ? 400 : 500 });
  } finally {
    if (!handedOff) { controller.abort(); await finalize(request.signal.aborted ? 'stopped' : 'failed'); }
  }
}