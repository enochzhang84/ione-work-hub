import { createOpenAI } from "@ai-sdk/openai";
import { experimental_streamTextLowMemory as streamTextLowMemory, stepCountIs, type ModelMessage, type LanguageModelUsage, type ToolSet } from "ai";
import { guardAIStream, type TerminalAIEvent } from './stream-guard';
import { normalizedAIError } from './errors';
import { writeAIDiagnostic } from './tool-diagnostics';

import {
  createLovableAiGatewayRunIdFetch,
  getLovableAiGatewayRunId,
  withLovableAiGatewayRunIdHeader,
} from "./run-id.ts";

export function createResponsesCall(
  request: Request,
  config: { baseURL: string; apiKey: string; model: string },
  messages: ModelMessage[],
  instructions?: string,
  onTerminal?: (event: TerminalAIEvent) => Promise<void> | void,
  signal: AbortSignal = request.signal,
  tools?: ToolSet,
  diagnostics?: { requestId: string; requireDatetime: boolean },
) {
  const runIdFetch = createLovableAiGatewayRunIdFetch(getLovableAiGatewayRunId(request));
  let resolveHeaders: (value: { status: number; message?: string; type?: string; headers?: Headers }) => void = () => {};
  const upstream = new Promise<{ status: number; message?: string; type?: string; headers?: Headers }>(resolve => { resolveHeaders = resolve; });
  const provider = createOpenAI({
    baseURL: `${config.baseURL.replace(/\/+$/, "").replace(/\/v1$/, "")}/v1`,
    apiKey: config.apiKey,
    headers: { "Lovable-API-Key": config.apiKey, "X-Lovable-AIG-SDK": "vercel-ai-sdk" },
    fetch: async (input, init) => {
      try {
        const response = await runIdFetch.fetch(input, init);
        if (diagnostics) writeAIDiagnostic({ event: 'upstream', request_id: diagnostics.requestId, model: config.model, run_id: runIdFetch.getRunId(), success: response.ok, ...(!response.ok ? { error_type: 'upstream_error' as const } : {}) });
        if (!response.ok) {
          const body = await response.clone().json().catch(() => ({})) as { message?: string; type?: string; code?: string; error?: { message?: string; type?: string; code?: string } };
          const normalized = normalizedAIError(response.status, body.type ?? body.error?.type ?? '', body.code ?? body.error?.code ?? '');
          resolveHeaders({ status: normalized.status, message: body.message ?? body.error?.message ?? `AI service error (${response.status})`, type: normalized.type, headers: response.headers });
        } else resolveHeaders({ status: response.status, headers: response.headers });
        return response.ok && response.body ? new Response(response.body.pipeThrough(guardAIStream(event=>onTerminal?.(event))), { status: response.status, headers: response.headers }) : response;
      } catch (error) { resolveHeaders({ status: signal.aborted ? 499 : 503, message: 'AI 连接中断 / AI connection interrupted' }); throw error; }
    },
  });
  const reasoning = config.model !== "openai/chat-latest";
  let usage: LanguageModelUsage | null = null;
  const result = streamTextLowMemory({
    model: provider.responses(config.model),
    // AI SDK 6 lacks `instructions`: rename this key to `system` there.
    ...(instructions ? { instructions } : {}),
    messages,
    abortSignal: signal,
    ...(tools ? { tools, stopWhen: stepCountIs(5), prepareStep: ({ stepNumber }) => ({ toolChoice: diagnostics?.requireDatetime && stepNumber === 0 ? { type: 'tool' as const, toolName: 'get_system_datetime' } : 'auto' as const }) } : {}),
    onEnd: event => { usage = event.totalUsage; },
    maxRetries: 0,
    streamRetries: 0,
    onError: () => { resolveHeaders({ status: signal.aborted ? 499 : 500, message: 'AI 请求失败，未自动重试 / AI request failed; not retried' }); },
    providerOptions: {
      openai: {
        store: false,
        ...(reasoning
          ? {
              forceReasoning: true,
              reasoningEffort: "low",
              reasoningSummary: "auto",
              include: ["reasoning.encrypted_content"],
            }
          : {}),
      },
    },
  });
  return {
    result,
    upstream,
    runIdFetch,
    getUsage: () => usage,
    response: () =>
      withLovableAiGatewayRunIdHeader(result.toUIMessageStreamResponse({ sendReasoning: true }), runIdFetch),
  };
}
