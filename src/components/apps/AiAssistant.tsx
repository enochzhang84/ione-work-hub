import { Copy, History, Plus, Pencil, Trash2, Eraser, X, ArrowUpRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useLanguage } from '@/i18n';
import { useAIAssistant } from '@/hooks/use-ai-assistant';
import { Conversation, ConversationContent, ConversationScrollButton } from '@/components/ai-elements/conversation';
import { Message, MessageContent, MessageResponse, MessageActions, MessageAction } from '@/components/ai-elements/message';
import { PromptInput, PromptInputTextarea, PromptInputFooter, PromptInputSubmit } from '@/components/ai-elements/prompt-input';
import { Shimmer } from '@/components/ai-elements/shimmer';
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogCancel, AlertDialogAction } from '@/components/ui/alert-dialog';
import assistantIcon from '@/assets/ai-assistant.png';
import { toast } from 'sonner';

export function AiPage({ embedded = false, compact = false, onExpand, onClose }: { embedded?: boolean; compact?: boolean; onExpand?: () => void; onClose?: () => void } = {}) {
  const ai = useAIAssistant(); const { language } = useLanguage(); const zh = language === 'zh-CN'; const T = (a: string, b: string) => zh ? a : b;
  const [input, setInput] = useState(''); const [history, setHistory] = useState(!compact); const inputRef = useRef<HTMLTextAreaElement>(null);
  const [rename, setRename] = useState<{ id: string; title: string } | null>(null);
  const [confirm, setConfirm] = useState<{ id: string; action: 'delete' | 'clear' } | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  useEffect(() => { if (window.matchMedia('(max-width: 640px)').matches) setHistory(false); }, []);
  useEffect(() => { void ai.ensure(); }, [ai.histories.data]);
  useEffect(() => {
    if (document.querySelector('[role="alertdialog"]') || rootRef.current?.closest('[hidden]')) return;
    if (!compact && document.querySelector('[data-ai-surface="panel"]')) return;
    const focused = document.activeElement;
    if ((focused instanceof HTMLInputElement || focused instanceof HTMLTextAreaElement) && focused !== inputRef.current) return;
    inputRef.current?.focus();
  }, [ai.active?.id, ai.status, compact, rename, confirm]);
  const submit = () => { const text = input.trim(); if (!text || ai.busy || ai.loading) return; setInput(''); void ai.send(text); inputRef.current?.focus(); };
  return <div ref={rootRef} className={`ai-workspace ${embedded ? 'h-full' : 'h-[75dvh] min-h-[480px]'} ${compact ? 'ai-compact' : ''}`} data-ai-surface={compact ? 'panel' : 'window'}>
    <header className="flex shrink-0 items-center gap-2 border-b border-border px-4 py-3">
      <img src={assistantIcon} width={30} height={30} alt="" className="size-7 object-contain" />
      <div className="min-w-0 flex-1"><h1 className="truncate text-sm font-semibold">{T('AI 助手', 'AI Assistant')}</h1><p className="text-[10px] text-muted-foreground">OpenAI · GPT-6 Astra</p></div>
      <Button variant="ghost" size="icon-sm" title={T('历史会话', 'Conversation history')} aria-label={T('历史会话', 'Conversation history')} onClick={() => setHistory(!history)}><History /></Button>
      <Button variant="ghost" size="icon-sm" title={T('新建对话', 'New conversation')} aria-label={T('新建对话', 'New conversation')} disabled={ai.busy || ai.loading} onClick={() => void ai.newConversation()}><Plus /></Button>
      {ai.active && <Button variant="ghost" size="icon-sm" title={T('清空当前会话', 'Clear conversation')} aria-label={T('清空当前会话', 'Clear conversation')} disabled={ai.busy} onClick={() => setConfirm({ id: ai.active?.id ?? '', action: 'clear' })}><Eraser /></Button>}
      {onExpand && <Button variant="ghost" size="icon-sm" aria-label={T('打开完整 AI 窗口', 'Open full AI window')} title={T('打开完整 AI 窗口', 'Open full AI window')} onClick={onExpand}><ArrowUpRight /></Button>}
      {onClose && <Button variant="ghost" size="icon-sm" aria-label={T('关闭 AI 面板', 'Close AI panel')} onClick={onClose}><X /></Button>}
    </header>
    <div className="flex min-h-0 flex-1">
      {history && <aside className="ai-history" aria-label={T('历史会话列表', 'Conversation list')}>
        {ai.histories.isLoading && <p className="p-3 text-xs text-muted-foreground">{T('读取中…', 'Loading…')}</p>}
        {ai.histories.error && <p role="alert" className="p-3 text-xs text-destructive">{ai.histories.error.message}</p>}
        {ai.histories.data?.map(c => <div key={c.id} className={`group flex items-center gap-0.5 rounded-md ${ai.active?.id === c.id ? 'bg-accent' : ''}`}>
          <Button variant="ghost" disabled={ai.busy || ai.loading} className="h-auto min-w-0 flex-1 justify-start px-2 py-2.5 text-left" onClick={() => { void ai.select(c.id); if (compact) setHistory(false); }}><span className="min-w-0"><span className="block truncate text-xs">{c.title}</span><time className="text-[10px] text-muted-foreground">{new Date(c.updated_at).toLocaleDateString(language)}</time></span></Button>
          <Button variant="ghost" size="icon-sm" className="size-6 shrink-0" disabled={ai.busy} aria-label={`${T('重命名', 'Rename')} ${c.title}`} title={T('重命名', 'Rename')} onClick={() => setRename({ id: c.id, title: c.title })}><Pencil className="size-3" /></Button>
          <Button variant="ghost" size="icon-sm" className="size-6 shrink-0" disabled={ai.busy} aria-label={`${T('删除', 'Delete')} ${c.title}`} title={T('删除', 'Delete')} onClick={() => setConfirm({ id: c.id, action: 'delete' })}><Trash2 className="size-3" /></Button>
        </div>)}
      </aside>}
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <Conversation className="min-h-0 flex-1"><ConversationContent className="gap-5 p-4 sm:p-5">
          {!ai.messages.length && <div className="flex min-h-40 flex-col items-center justify-center py-8 text-center"><img src={assistantIcon} alt="ioneApps AI" width={72} height={72} className="mb-4 size-16 object-contain" /><h2 className="text-lg font-medium">{T('你好，今天想聊什么？', 'Hello. What’s on your mind?')}</h2></div>}
          {ai.messages.map((m, i) => <Message key={m.id} from={m.role} data-message-role={m.role}><MessageContent className={m.role === 'user' ? 'group-[.is-user]:bg-primary group-[.is-user]:text-primary-foreground' : ''}>
            {m.parts.map((part, j) => part.type === 'text' ? (ai.settings.data?.stream === false && ai.busy && m.role === 'assistant' && i === ai.messages.length - 1 ? null : <MessageResponse key={j} isAnimating={ai.busy && i === ai.messages.length - 1}>{part.text}</MessageResponse>) : part.type === 'reasoning' ? <details key={j} className="text-xs text-muted-foreground"><summary>{T('思考摘要', 'Reasoning summary')}</summary><MessageResponse>{part.text}</MessageResponse></details> : null)}
          </MessageContent>{Boolean(m.metadata) && typeof m.metadata === 'object' && m.metadata !== null && 'status' in m.metadata && (m.metadata.status === 'stopped' || m.metadata.status === 'failed') && <p className="text-xs text-muted-foreground">{m.metadata.status === 'stopped' ? T('已停止', 'Stopped') : T('请求未完成', 'Request incomplete')}</p>}{m.role === 'assistant' && <MessageActions><MessageAction label={T('复制回复', 'Copy reply')} tooltip={T('复制回复', 'Copy reply')} onClick={() => void navigator.clipboard.writeText(m.parts.filter(p => p.type === 'text').map(p => p.text).join('\n')).catch(() => toast.error(T('复制失败', 'Could not copy')))}><Copy className="size-3" /></MessageAction></MessageActions>}</Message>)}
          {ai.busy && <div role="status"><Shimmer>{T('正在回复…', 'Thinking…')}</Shimmer></div>}
          {ai.loading && <p role="status" className="text-xs text-muted-foreground">{T('读取会话中…', 'Loading conversation…')}</p>}
        </ConversationContent><ConversationScrollButton /></Conversation>
        {(ai.problem || ai.settings.data?.state?.status && ai.settings.data.state.status !== 'ready') && <p role="alert" className="mx-4 mb-2 rounded-md border border-destructive/20 bg-destructive/5 p-3 text-xs text-destructive">{ai.problem ?? ai.settings.data?.state?.reason}</p>}
        <div className="shrink-0 p-3 pt-1"><PromptInput onSubmit={submit} className="rounded-lg"><PromptInputTextarea ref={inputRef} value={input} onChange={e => setInput(e.target.value)} placeholder={T('发送消息…', 'Message…')} aria-label={T('AI 消息', 'AI message')} className="min-h-16 max-h-40" /><PromptInputFooter><span className="text-[10px] text-muted-foreground">GPT-6 Astra</span><PromptInputSubmit status={ai.status} onStop={ai.stop} disabled={!ai.busy && (!input.trim() || ai.loading)} aria-label={ai.busy ? T('停止生成', 'Stop generating') : T('发送 AI 消息', 'Send AI message')} title={ai.busy ? T('停止生成', 'Stop generating') : T('发送 AI 消息', 'Send AI message')} /></PromptInputFooter></PromptInput></div>
      </div>
    </div>
    <AlertDialog open={!!confirm} onOpenChange={open => { if (!open) setConfirm(null); }}><AlertDialogContent className="z-[500]"><AlertDialogHeader><AlertDialogTitle>{confirm?.action === 'delete' ? T('删除此对话？', 'Delete this conversation?') : T('清空此对话？', 'Clear this conversation?')}</AlertDialogTitle><AlertDialogDescription>{T('仅删除此会话的内容，不影响其他数据。', 'Only this conversation is affected. Other data stays unchanged.')}</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>{T('取消', 'Cancel')}</AlertDialogCancel><AlertDialogAction onClick={() => { if (confirm) void ai.edit(confirm.id, confirm.action); setConfirm(null); }}>{T('确认', 'Confirm')}</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>
    <AlertDialog open={!!rename} onOpenChange={open => { if (!open) setRename(null); }}><AlertDialogContent className="z-[500]"><AlertDialogHeader><AlertDialogTitle>{T('重命名对话', 'Rename conversation')}</AlertDialogTitle><AlertDialogDescription>{T('对话名称', 'Conversation name')}</AlertDialogDescription></AlertDialogHeader><Input autoFocus aria-label={T('对话名称', 'Conversation name')} maxLength={120} value={rename?.title ?? ''} onChange={e => { if (rename) setRename({ ...rename, title: e.target.value }); }} /><AlertDialogFooter><AlertDialogCancel>{T('取消', 'Cancel')}</AlertDialogCancel><AlertDialogAction disabled={!rename?.title.trim()} onClick={() => { if (rename) void ai.edit(rename.id, 'rename', rename.title); setRename(null); }}>{T('保存名称', 'Save name')}</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>
  </div>;
}
