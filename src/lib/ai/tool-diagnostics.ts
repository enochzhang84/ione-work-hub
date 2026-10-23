import { AI_MODEL } from './policy';

export type AIToolName = 'get_system_datetime' | 'list_available_apps' | 'search_toolbox_apps' | 'get_app_information';
export type AIDiagnostic = {
  event: 'request' | 'upstream' | 'tool';
  request_id: string;
  model: string;
  run_id?: string | undefined;
  tool?: AIToolName;
  success?: boolean;
  duration_ms?: number;
  error_type?: 'datetime_unavailable' | 'catalog_unavailable' | 'transport_error' | 'upstream_error';
};

/** Project only fixed diagnostic fields: never log tool input/output, errors or private messages. */
export function writeAIDiagnostic(event: AIDiagnostic) {
  console.info('[ai-tools]', JSON.stringify({
    event: event.event, request_id: event.request_id, model: event.model,
    ...(event.run_id ? { run_id: event.run_id } : {}),
    ...(event.tool ? { tool: event.tool } : {}),
    ...(event.success === undefined ? {} : { success: event.success }),
    ...(event.duration_ms === undefined ? {} : { duration_ms: event.duration_ms }),
    ...(event.error_type ? { error_type: event.error_type } : {}),
  }));
}

export function createToolExecutor(requestId: string, log: (event: AIDiagnostic) => void = writeAIDiagnostic) {
  return async <T>(name: AIToolName, execute: () => Promise<T> | T): Promise<T | { error: string; error_type: 'datetime_unavailable' | 'catalog_unavailable' }> => {
    const started = performance.now();
    try {
      const result = await execute();
      log({ event: 'tool', request_id: requestId, model: AI_MODEL, tool: name, success: true, duration_ms: Math.round(performance.now() - started) });
      return result;
    } catch {
      const errorType = name === 'get_system_datetime' ? 'datetime_unavailable' : 'catalog_unavailable';
      log({ event: 'tool', request_id: requestId, model: AI_MODEL, tool: name, success: false, duration_ms: Math.round(performance.now() - started), error_type: errorType });
      return { error: name === 'get_system_datetime' ? '当前时间读取失败，请稍后主动重试 / Could not read current time; try again later' : '应用目录读取失败，请稍后主动重试 / Could not read the app catalog; try again later', error_type: errorType };
    }
  };
}