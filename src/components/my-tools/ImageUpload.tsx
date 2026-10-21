import { useRef } from 'react';
import { Upload, X } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export function ImageUpload({ value, onChange, label = '图片' }: { value: string | null | undefined; onChange: (value: string | null) => void; folder?: string; label?: string }) {
  const input = useRef<HTMLInputElement>(null);
  return <div className="space-y-2"><p className="text-sm font-medium">{label}</p><div className="flex flex-wrap gap-3">
    <div className="grid h-24 w-32 place-items-center overflow-hidden rounded-md border border-border bg-muted text-xs text-muted-foreground">{value ? <img src={value} alt="" className="size-full object-cover" /> : '无图'}</div>
    <div className="min-w-0 flex-1 space-y-2"><input ref={input} type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="hidden" onChange={event => {
      const file = event.target.files?.[0]; event.target.value = '';
      if (!file) return;
      if (!['image/png','image/jpeg','image/webp','image/gif'].includes(file.type) || file.size > 4 * 1024 * 1024) { toast.error('请选择 4MB 以内的图片'); return; }
      const reader = new FileReader(); reader.onload = () => { if (typeof reader.result === 'string') onChange(reader.result); }; reader.onerror = () => toast.error('无法读取图片'); reader.readAsDataURL(file);
    }} /><div className="flex gap-2"><Button type="button" size="sm" variant="outline" onClick={() => input.current?.click()}><Upload />上传图片</Button>{value && <Button type="button" size="sm" variant="ghost" onClick={() => onChange(null)}><X />移除</Button>}</div><Input aria-label="图片地址" value={value?.startsWith('data:') ? '' : value ?? ''} placeholder="https://…" onChange={event => onChange(event.target.value || null)} /></div>
  </div></div>;
}