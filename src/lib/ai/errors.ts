export function normalizedAIError(status: number, type = '', code = '') {
  const specific = ['credit_limit_reached', 'ai_disabled', 'workspace_ai_disabled', 'insufficient_quota', 'model_requires_retention_consent', 'model_vendor_not_enabled', 'provider_not_available_in_region'].find(value => value === code || value === type);
  const category = specific ?? type;
  const inferred = category === 'insufficient_quota' ? 402 : ['ai_disabled', 'workspace_ai_disabled', 'credit_limit_reached', 'model_requires_retention_consent', 'model_vendor_not_enabled', 'provider_not_available_in_region'].includes(category) ? 403 : ['authentication_error', 'invalid_api_key'].includes(category) ? 401 : type === 'permission_error' ? 403 : status;
  return { status: status >= 400 && status !== 500 ? status : inferred, type: category };
}
// The shared service row is readable by all signed-in accounts. Never put request-specific diagnostics there.
export function sharedAIError(status: number, type: string) {
  if (status === 402) return { type: 'credits', message: 'AI 额度不足，请在设置中的套餐与额度补充额度后主动重试 / Insufficient AI credits; add credits in Settings → Plans & credits, then retry explicitly' };
  if (type === 'credit_limit_reached') return { type, message: 'AI 支出达到工作区上限，请管理员提高 AI 用量上限 / Workspace AI spending limit reached; a workspace admin must raise the limit' };
  if (['ai_disabled', 'workspace_ai_disabled'].includes(type)) return { type: 'workspace_ai_disabled', message: '工作区 AI 已停用，请管理员恢复后再发起请求 / Workspace AI disabled; an admin must restore access' };
  if (type === 'model_requires_retention_consent') return { type, message: '此模型需要管理员确认扩展保留模型授权 / This model requires workspace extended-retention consent' };
  if (type === 'model_vendor_not_enabled') return { type, message: '此模型的服务商尚未启用，请管理员在 AI 连接设置中启用 / This model vendor must be enabled by a workspace admin' };
  if (type === 'provider_not_available_in_region') return { type, message: '当前区域不能使用此模型 / This model is unavailable in the workspace inference region' };
  if (status === 403) return { type: 'provider_denied', message: 'AI 服务拒绝访问，恢复权限前不会重试 / AI service access denied; no retries until access is restored' };
  if (status === 401) return { type: 'configuration', message: 'AI 服务配置不可用 / AI service configuration unavailable' };
  if (status === 404) return { type: 'unavailable', message: '当前 AI 模型或服务不可用 / The configured AI model or service is unavailable' };
  return { type: 'service_error', message: 'AI 请求失败，未自动重试 / AI request failed; not retried' };
}