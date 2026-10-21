import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { MyToolsBrowser } from './MyToolsBrowser';
import { useLanguage } from '@/i18n';

export function MyToolsDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const { language } = useLanguage();
  const zh = language === 'zh-CN';
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex h-[96dvh] w-[98vw] max-w-none flex-col gap-0 overflow-hidden p-0 sm:h-[88vh] sm:w-[88vw] sm:max-w-none sm:rounded-2xl">
        <DialogHeader className="border-b border-border px-5 py-4 text-left">
          <DialogTitle>{zh ? '我的工具' : 'My Tools'}</DialogTitle>
          <DialogDescription className="sr-only">{zh ? '浏览、搜索和使用工具' : 'Browse, search and use tools'}</DialogDescription>
        </DialogHeader>
        <div className="min-h-0 flex-1">{open && <MyToolsBrowser />}</div>
      </DialogContent>
    </Dialog>
  );
}
