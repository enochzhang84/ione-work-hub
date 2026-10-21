import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { Plus } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { adminCreatePage } from '@/lib/my-tools/cms.functions';

export function NewMyToolsPage() {
  const create = useServerFn(adminCreatePage);
  const client = useQueryClient();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const mutation = useMutation({ mutationFn: () => create({ data: { title, slug, page_type: 'tools' } }), onSuccess: () => { client.invalidateQueries({ queryKey: ['my-tools', 'pages'] }); setOpen(false); setTitle(''); setSlug(''); toast.success('已创建独立工具目录'); }, onError: (error: Error) => toast.error(error.message) });
  return <><Button variant="outline" size="sm" onClick={() => setOpen(true)}><Plus />新建工具页面</Button><Dialog open={open} onOpenChange={setOpen}><DialogContent><DialogHeader><DialogTitle>新建工具页面</DialogTitle><DialogDescription>仅保存到你的独立工具目录，不修改原有工具列表。</DialogDescription></DialogHeader><form className="space-y-4" onSubmit={event => { event.preventDefault(); mutation.mutate(); }}><div className="space-y-2"><Label htmlFor="my-tools-page-title">页面名称</Label><Input id="my-tools-page-title" required value={title} onChange={event => setTitle(event.target.value)} /></div><div className="space-y-2"><Label htmlFor="my-tools-page-slug">页面标识</Label><Input id="my-tools-page-slug" required pattern="[a-z0-9-]+" value={slug} onChange={event => setSlug(event.target.value)} /></div><Button type="submit" disabled={mutation.isPending}>创建</Button></form></DialogContent></Dialog></>;
}