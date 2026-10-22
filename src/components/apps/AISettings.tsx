import { Activity, CheckCircle2, Loader2, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { useAIAssistant } from '@/hooks/use-ai-assistant';
import { useLanguage } from '@/i18n';
import { useState } from 'react';
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogCancel, AlertDialogAction } from '@/components/ui/alert-dialog';

export function AISettings() {
  const ai = useAIAssistant(); const { language } = useLanguage(); const zh = language === 'zh-CN'; const T = (a: string, b: string) => zh ? a : b;
  const state = ai.settings.data?.state;
  const [testConfirm, setTestConfirm] = useState(false);
  const usage = ai.lastUsage && typeof ai.lastUsage === 'object' ? ai.lastUsage as Record<string, unknown> : null;
  return <div className="space-y-5">
    <div className="flex items-center gap-3 border-b border-border pb-4"><ShieldCheck className="size-6 text-primary" /><div><p className="text-sm font-medium">Lovable AI · OpenAI</p><p className="text-xs text-muted-foreground">{T('账号专属会话', 'Private account conversations')}</p></div></div>
    <label className="block space-y-2 text-sm"><span>{T('服务提供商', 'Provider')}</span><Select value="openai"><SelectTrigger aria-label={T('AI 服务提供商', 'AI provider')}><SelectValue /></SelectTrigger><SelectContent className="z-[500]"><SelectItem value="openai">OpenAI · Lovable AI</SelectItem><SelectItem value="gemini" disabled>Google Gemini · {T('未接通', 'Not connected')}</SelectItem><SelectItem value="claude" disabled>Anthropic Claude · {T('未接通', 'Not connected')}</SelectItem><SelectItem value="ollama" disabled>Ollama · {T('未配置可访问服务', 'No reachable service configured')}</SelectItem></SelectContent></Select></label>
    <label className="block space-y-2 text-sm"><span>{T('默认模型', 'Default model')}</span><Select value={ai.model}><SelectTrigger aria-label={T('默认 AI 模型', 'Default AI model')}><SelectValue /></SelectTrigger><SelectContent className="z-[500]"><SelectItem value={ai.model}>GPT-6 Astra</SelectItem></SelectContent></Select></label>
    <div className="flex items-center justify-between gap-3 border-t border-border pt-4"><span className="text-sm">{T('逐步显示回复', 'Stream replies')}</span><Switch aria-label={T('逐步显示回复', 'Stream replies')} checked={ai.settings.data?.stream !== false} onCheckedChange={value => void ai.setStream(value)} /></div>
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4"><div className="flex items-center gap-2 text-sm">{ai.busy ? <Loader2 className="size-4 animate-spin" /> : state?.status === 'ready' ? <CheckCircle2 className="size-4 text-primary" /> : <Activity className="size-4 text-muted-foreground" />}<span>{ai.busy ? T('连接中', 'Connecting') : state?.status === 'ready' ? T('已连接', 'Connected') : state ? T('已暂停', 'Paused') : T('尚未测试', 'Not tested')}</span></div><Button variant="outline" size="sm" disabled={ai.busy || ai.loading || !!state && state.status !== 'ready'} onClick={() => setTestConfirm(true)}>{T('测试连接', 'Test connection')}</Button></div>
    {(ai.problem || state?.reason && state.status !== 'ready') && <p role="alert" className="text-xs text-destructive">{ai.problem ?? state?.reason}</p>}
    <div className="border-t border-border pt-4"><h3 className="text-sm font-medium">{T('最近回复用量', 'Latest reply usage')}</h3><p className="mt-2 text-xs text-muted-foreground">{usage ? `${T('输入', 'Input')}: ${usage['inputTokens'] ?? '—'} · ${T('输出', 'Output')}: ${usage['outputTokens'] ?? '—'} · ${T('合计', 'Total')}: ${usage['totalTokens'] ?? '—'}` : T('暂无已保存用量', 'No saved usage yet')}</p></div>
    <AlertDialog open={testConfirm} onOpenChange={setTestConfirm}><AlertDialogContent className="z-[500]"><AlertDialogHeader><AlertDialogTitle>{T('发送连接测试？', 'Send connection test?')}</AlertDialogTitle><AlertDialogDescription>{T('此测试会使用 AI 额度，并将测试问题和回复保存到当前私人会话。', 'This test uses AI credits and saves the test question and reply in your current private conversation.')}</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>{T('取消', 'Cancel')}</AlertDialogCancel><AlertDialogAction onClick={() => {setTestConfirm(false);void ai.send(zh ? '连接测试：请只回复“连接成功”。' : 'Connection test: reply only “Connected”.');}}>{T('发送测试', 'Send test')}</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>
  </div>;
}