import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Image, Palette, Languages, Dock, User, Check, RotateCcw, Upload, Trash2, Pencil, Keyboard, Database, LogOut, Download, FileUp } from 'lucide-react';
import { useNavigate } from '@tanstack/react-router';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { Progress } from '@/components/ui/progress';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { useLanguage } from '@/i18n';
import { useProfile, useRoles, useSession, ROLE_LABELS } from '@/hooks/use-auth';
import { useUserWallpapers, useWallpaperMutations, type UserWallpaper } from '@/hooks/use-wallpapers';
import { supabase } from '@/integrations/supabase/client';
import { WALLPAPERS } from './wallpapers';
import { AISettings } from '@/components/apps/AISettings';
import { Bot } from 'lucide-react';
import { ACCENTS, DEFAULT_DESKTOP, DOCK_KEYS, SHORTCUT_KEYS, WALLPAPER_KEYS, WALLPAPER_MAX_BYTES, defaultsFor, exportSettings, formatClock, parseSettingsImport, validateWallpaperFile, type DesktopPreferences } from '@/lib/desktop/preferences';

type Save = (patch: Partial<DesktopPreferences>) => Promise<void>;
type Confirm = { title: string; body: string; run: () => Promise<void> | void } | null;

function Card({ title, desc, children }: { title: string; desc?: string; children: ReactNode }) {
  return <section className="settings-card"><header className="mb-3"><h3 className="text-sm font-semibold">{title}</h3>{desc && <p className="mt-0.5 text-xs text-muted-foreground">{desc}</p>}</header><div className="space-y-3">{children}</div></section>;
}
function Row({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3 first:border-t-0 first:pt-0"><div className="min-w-0"><p className="text-sm">{label}</p>{hint && <p className="text-xs text-muted-foreground">{hint}</p>}</div><div className="flex flex-wrap items-center gap-2">{children}</div></div>;
}
function Seg<T extends string>({ value, options, onChange }: { value: T; options: [T, string][]; onChange: (v: T) => void }) {
  return <div className="settings-seg" role="radiogroup">{options.map(([v, l]) => <button key={v} type="button" role="radio" aria-checked={value === v} className={value === v ? 'is-on' : ''} onClick={() => onChange(v)}>{l}</button>)}</div>;
}
function RangeRow({ label, value, min, max, unit, onCommit }: { label: string; value: number; min: number; max: number; unit: string; onCommit: (n: number) => void }) {
  const [v, setV] = useState(value); useEffect(() => setV(value), [value]);
  return <Row label={label}><div className="flex w-56 items-center gap-3"><Slider aria-label={label} min={min} max={max} step={1} value={[v]} onValueChange={([n]) => setV(n ?? v)} onValueCommit={([n]) => onCommit(n ?? v)} /><span className="w-12 text-right text-xs tabular-nums text-muted-foreground">{v}{unit}</span></div></Row>;
}

export function DesktopSettings({ preferences: p, save }: { preferences: DesktopPreferences; save: Save }) {
  const { language, setLanguage } = useLanguage(); const zh = language === 'zh-CN'; const T = (a: string, b: string) => zh ? a : b;
  const [tab, setTab] = useState('wallpaper'); const [city, setCity] = useState(p.city); const [confirm, setConfirm] = useState<Confirm>(null);
  const tabs = [{ id: 'wallpaper', icon: Image, label: T('桌面与壁纸', 'Desktop & Wallpaper') }, { id: 'dock', icon: Dock, label: T('Dock', 'Dock') }, { id: 'theme', icon: Palette, label: T('外观', 'Appearance') }, { id: 'language', icon: Languages, label: T('语言与时间', 'Language & Time') }, { id: 'shortcuts', icon: Keyboard, label: T('快捷操作', 'Shortcuts') }, { id: 'account', icon: User, label: T('账户', 'Account') }, { id: 'data', icon: Database, label: T('数据与备份', 'Data & Backup') }, { id: 'ai', icon: Bot, label: T('AI 设置', 'AI Settings') }];
  const ok = () => toast.success(T('已保存', 'Saved'), { duration: 1200 });
  const set: Save = patch => save(patch).then(() => { ok(); });
  return <div className="settings-shell">
    <nav className="settings-nav" aria-label={T('设置分类', 'Settings sections')}>{tabs.map(t => <button key={t.id} type="button" aria-current={tab === t.id} className={tab === t.id ? 'is-on' : ''} onClick={() => setTab(t.id)}><t.icon className="size-4" /><span>{t.label}</span></button>)}</nav>
    <div className="settings-body">
      <h2 className="mb-4 text-lg font-semibold">{tabs.find(t => t.id === tab)?.label}</h2>
      {tab === 'wallpaper' && <WallpaperPane p={p} set={set} save={save} zh={zh} setConfirm={setConfirm} />}
      {tab === 'dock' && <div className="space-y-4"><Card title={T('Dock 外观', 'Dock appearance')} desc={T('所有更改立即生效。', 'Changes apply immediately.')}>
        <RangeRow label={T('图标大小', 'Icon size')} value={p.dockSize} min={40} max={72} unit="px" onCommit={n => void set({ dockSize: n })} />
        <RangeRow label={T('图标间距', 'Icon spacing')} value={p.dockGap} min={4} max={24} unit="px" onCommit={n => void set({ dockGap: n })} />
        <RangeRow label={T('背景不透明度', 'Background opacity')} value={p.dockOpacity} min={30} max={100} unit="%" onCommit={n => void set({ dockOpacity: n })} />
        <Row label={T('Dock 位置', 'Position')}><Seg value={p.dockPosition} options={[['left', T('左', 'Left')], ['bottom', T('下', 'Bottom')], ['right', T('右', 'Right')]]} onChange={v => void set({ dockPosition: v })} /></Row>
        <Row label={T('自动隐藏 Dock', 'Automatically hide')} hint={T('鼠标移到屏幕边缘时显示', 'Shows when the pointer reaches the edge')}><Switch checked={p.dockAutoHide} onCheckedChange={v => void set({ dockAutoHide: v })} aria-label={T('自动隐藏 Dock', 'Automatically hide')} /></Row>
        <Row label={T('悬停放大', 'Magnification')}><Switch checked={p.magnify} onCheckedChange={v => void set({ magnify: v })} aria-label={T('悬停放大', 'Magnification')} /></Row>
      </Card><Button variant="outline" size="sm" onClick={() => setConfirm({ title: T('恢复 Dock 默认设置？', 'Reset Dock settings?'), body: T('只重置 Dock 外观与位置，固定的应用不变。', 'Only Dock appearance and position are reset; pinned apps stay.'), run: () => set(defaultsFor(DOCK_KEYS)) })}><RotateCcw />{T('恢复 Dock 默认设置', 'Reset Dock')}</Button></div>}
      {tab === 'theme' && <div className="space-y-4"><Card title={T('外观模式', 'Appearance')}>
        <Row label={T('主题', 'Theme')}><Seg value={p.theme} options={[['light', T('浅色', 'Light')], ['dark', T('深色', 'Dark')], ['system', T('跟随系统', 'System')]]} onChange={v => void set({ theme: v })} /></Row>
        <Row label={T('强调色', 'Accent color')}><div className="flex gap-2">{ACCENTS.map(a => <button key={a} type="button" aria-label={a} aria-pressed={p.accent === a} className={`accent-swatch swatch-${a} ${p.accent === a ? 'is-on' : ''}`} onClick={() => void set({ accent: a })} />)}</div></Row>
      </Card><Card title={T('窗口与动画', 'Windows & motion')}>
        <Row label={T('窗口透明效果', 'Window translucency')}><Switch checked={p.translucent} onCheckedChange={v => void set({ translucent: v })} aria-label={T('窗口透明效果', 'Window translucency')} /></Row>
        {p.translucent && <RangeRow label={T('模糊强度', 'Blur strength')} value={p.blur} min={0} max={40} unit="px" onCommit={n => void set({ blur: n })} />}
        <Row label={T('界面动画', 'Interface animations')}><Switch checked={p.animations} onCheckedChange={v => void set({ animations: v })} aria-label={T('界面动画', 'Interface animations')} /></Row>
      </Card></div>}
      {tab === 'language' && <div className="space-y-4"><Card title={T('语言', 'Language')} desc={T('繁体中文暂未提供。', 'Traditional Chinese is not available yet.')}>
        <Row label={T('界面语言', 'Interface language')}><Seg value={language} options={[['zh-CN', '简体中文'], ['en', 'English']]} onChange={v => setLanguage(v)} /></Row>
      </Card><Card title={T('时间与日期', 'Time & date')} desc={`${T('预览', 'Preview')}: ${(() => { const f = formatClock(new Date(), p, language); return `${f.date} ${f.time}`.trim(); })()}`}>
        <Row label={T('时钟', 'Clock')}><Seg value={p.clock} options={[['24', T('24 小时', '24-hour')], ['12', T('12 小时', '12-hour')]]} onChange={v => void set({ clock: v })} /></Row>
        <Row label={T('日期格式', 'Date format')}><Seg value={p.dateFormat} options={[['weekday', T('星期+日期', 'Weekday')], ['short', T('数字', 'Numeric')], ['iso', 'YYYY-MM-DD'], ['none', T('不显示', 'Hidden')]]} onChange={v => void set({ dateFormat: v })} /></Row>
        <Row label={T('显示秒数', 'Show seconds')}><Switch checked={p.seconds} onCheckedChange={v => void set({ seconds: v })} aria-label={T('显示秒数', 'Show seconds')} /></Row>
      </Card><Card title={T('天气城市', 'Weather city')}><form className="flex gap-2" onSubmit={e => { e.preventDefault(); void set({ city: city.trim() }); }}><Input aria-label={T('天气城市', 'Weather city')} value={city} onChange={e => setCity(e.target.value)} placeholder={T('例如 Los Angeles', 'e.g. Los Angeles')} /><Button type="submit" variant="outline">{T('保存', 'Save')}</Button></form></Card></div>}
      {tab === 'shortcuts' && <div className="space-y-4"><Card title={T('右键菜单', 'Context menus')} desc={T('关闭后该区域恢复浏览器默认右键菜单；输入框和普通网页区域不受影响。', 'When off, that area uses the browser menu again. Inputs and normal pages are unaffected.')}>
        <Row label={T('Dock 右键菜单', 'Dock menu')}><Switch checked={p.dockMenu} onCheckedChange={v => void set({ dockMenu: v })} aria-label={T('Dock 右键菜单', 'Dock menu')} /></Row>
        <Row label={T('桌面空白处右键菜单', 'Desktop menu')}><Switch checked={p.desktopMenu} onCheckedChange={v => void set({ desktopMenu: v })} aria-label={T('桌面空白处右键菜单', 'Desktop menu')} /></Row>
      </Card><Card title={T('键盘快捷键', 'Keyboard shortcuts')}>
        {[['⌘K / Ctrl+K', T('打开全局搜索', 'Open global search')], ['Esc', T('关闭菜单或弹窗', 'Close menus and dialogs')], [T('右键', 'Right-click'), T('打开桌面或 Dock 菜单', 'Open desktop or Dock menu')]].map(([k, d]) => <Row key={k} label={d ?? ''}><kbd className="rounded-md border border-border bg-muted px-2 py-0.5 text-xs">{k}</kbd></Row>)}
      </Card><Button variant="outline" size="sm" onClick={() => void set(defaultsFor(SHORTCUT_KEYS))}><RotateCcw />{T('恢复默认快捷操作', 'Restore default shortcuts')}</Button></div>}
      {tab === 'account' && <AccountPane zh={zh} />}
      {tab === 'ai' && <AISettings />}
      {tab === 'data' && <DataPane p={p} save={save} zh={zh} setConfirm={setConfirm} />}
    </div>
    <AlertDialog open={!!confirm} onOpenChange={o => { if (!o) setConfirm(null); }}><AlertDialogContent className="z-[500]"><AlertDialogHeader><AlertDialogTitle>{confirm?.title}</AlertDialogTitle><AlertDialogDescription>{confirm?.body}</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>{T('取消', 'Cancel')}</AlertDialogCancel><AlertDialogAction onClick={() => { const c = confirm; setConfirm(null); void Promise.resolve(c?.run()).catch((e: Error) => toast.error(e.message)); }}>{T('确认', 'Confirm')}</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>
  </div>;
}

function WallpaperPane({ p, set, save, zh, setConfirm }: { p: DesktopPreferences; set: Save; save: Save; zh: boolean; setConfirm: (c: Confirm) => void }) {
  const T = (a: string, b: string) => zh ? a : b;
  const mine = useUserWallpapers(); const mut = useWallpaperMutations();
  const [pending, setPending] = useState<{ file: File; url: string } | null>(null); const [progress, setProgress] = useState(0); const [drag, setDrag] = useState(false);
  const [editing, setEditing] = useState<{ id: string; title: string } | null>(null); const input = useRef<HTMLInputElement>(null);
  useEffect(() => () => { if (pending) URL.revokeObjectURL(pending.url); }, [pending]);
  const pickFile = (file?: File) => {
    if (!file) return; const bad = validateWallpaperFile(file);
    if (bad) { toast.error(bad === 'type' ? T('仅支持 JPG、PNG、WebP', 'Only JPG, PNG and WebP are supported') : T(`文件超过 ${WALLPAPER_MAX_BYTES / 1048576}MB`, `File exceeds ${WALLPAPER_MAX_BYTES / 1048576}MB`)); return; }
    setPending({ file, url: URL.createObjectURL(file) }); setProgress(0);
  };
  const doUpload = () => { if (!pending) return; mut.upload.mutate({ file: pending.file, onProgress: setProgress }, { onSuccess: id => { setPending(null); toast.success(T('已加入「我的壁纸」', 'Added to My Wallpapers'), { action: { label: T('设为壁纸', 'Use'), onClick: () => void set({ wallpaper: `custom:${id}` }) } }); }, onError: e => toast.error(`${T('上传失败', 'Upload failed')}: ${e.message}`) }); };
  const del = (w: UserWallpaper) => setConfirm({ title: T('删除这张壁纸？', 'Delete this wallpaper?'), body: T('文件将被永久删除。', 'The file will be permanently deleted.'), run: async () => {
    const key = `custom:${w.id}`;
    if (p.wallpaper === key || p.rotateSet.includes(key)) await save({ ...(p.wallpaper === key ? { wallpaper: DEFAULT_DESKTOP.wallpaper } : {}), rotateSet: p.rotateSet.filter(x => x !== key) });
    await mut.remove.mutateAsync(w); toast.success(T('已删除', 'Deleted'));
  } });
  const toggleRotate = (id: string) => void set({ rotateSet: p.rotateSet.includes(id) ? p.rotateSet.filter(x => x !== id) : [...p.rotateSet, id] });
  const tile = (id: string, title: string, image: string | null, extra?: ReactNode) => <div key={id} className={`wallpaper-card ${p.wallpaper === id ? 'is-on' : ''}`}>
    <button type="button" className="block w-full" aria-label={`${T('设为壁纸', 'Use')} ${title}`} onClick={() => void set({ wallpaper: id })}>{image ? <img src={image} alt="" loading="lazy" width={320} height={180} className="aspect-video w-full object-cover" /> : <span className="block aspect-video w-full bg-surface" />}{p.wallpaper === id && <span className="wallpaper-check"><Check className="size-3" /></span>}</button>
    <div className="flex items-center gap-1 p-2 text-xs"><span className="min-w-0 flex-1 truncate">{title}</span>{p.rotate !== 'off' && <input type="checkbox" aria-label={T('加入轮换', 'Include in rotation')} title={T('加入轮换', 'Include in rotation')} checked={p.rotateSet.includes(id)} onChange={() => toggleRotate(id)} />}{extra}</div>
  </div>;
  return <div className="space-y-4">
    <Card title={T('系统壁纸', 'System wallpapers')} desc={T('系统壁纸不可删除。', 'System wallpapers cannot be deleted.')}><div className="wallpaper-grid">{WALLPAPERS.map(w => tile(w.id, w.title, w.image))}</div></Card>
    <Card title={T('我的壁纸', 'My wallpapers')} desc={T('仅你自己可见。支持 JPG、PNG、WebP，单张最大 10MB。', 'Private to you. JPG, PNG or WebP, up to 10MB each.')}>
      <div className={`wallpaper-drop ${drag ? 'is-drag' : ''}`} onDragOver={e => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)} onDrop={e => { e.preventDefault(); setDrag(false); pickFile(e.dataTransfer.files[0]); }}>
        {pending ? <div className="flex w-full flex-wrap items-center gap-3"><img src={pending.url} alt={T('上传预览', 'Upload preview')} className="h-20 w-36 rounded-md object-cover" /><div className="min-w-0 flex-1 text-xs"><p className="truncate font-medium">{pending.file.name}</p><p className="text-muted-foreground">{(pending.file.size / 1048576).toFixed(1)} MB</p>{mut.upload.isPending && <Progress value={progress} className="mt-2 h-1.5" aria-label={T('上传进度', 'Upload progress')} />}</div><Button size="sm" onClick={doUpload} disabled={mut.upload.isPending}><Upload />{mut.upload.isPending ? `${progress}%` : T('上传', 'Upload')}</Button><Button size="sm" variant="ghost" disabled={mut.upload.isPending} onClick={() => setPending(null)}>{T('取消', 'Cancel')}</Button></div>
          : <button type="button" className="flex w-full flex-col items-center gap-1 py-4 text-xs text-muted-foreground" onClick={() => input.current?.click()}><Upload className="size-5" />{T('点击选择或拖拽图片到这里', 'Click to choose or drop an image here')}</button>}
        <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={e => { pickFile(e.target.files?.[0]); e.target.value = ''; }} />
      </div>
      {mine.isError && <p className="text-xs text-destructive">{T('我的壁纸读取失败', 'Could not load your wallpapers')}</p>}
      {(mine.data?.length ?? 0) > 0 && <div className="wallpaper-grid">{mine.data!.map(w => editing?.id === w.id
        ? <form key={w.id} className="wallpaper-card flex flex-col gap-2 p-2" onSubmit={e => { e.preventDefault(); if (!editing.title.trim()) return; mut.rename.mutate(editing, { onSuccess: () => { setEditing(null); toast.success(T('已重命名', 'Renamed')); }, onError: er => toast.error(er.message) }); }}><Input autoFocus aria-label={T('壁纸名称', 'Wallpaper name')} value={editing.title} maxLength={80} onChange={e => setEditing({ ...editing, title: e.target.value })} /><div className="flex gap-1"><Button size="sm" type="submit">{T('保存', 'Save')}</Button><Button size="sm" type="button" variant="ghost" onClick={() => setEditing(null)}>{T('取消', 'Cancel')}</Button></div></form>
        : tile(`custom:${w.id}`, w.title, w.url, <><Button size="icon" variant="ghost" className="size-6" aria-label={T('重命名', 'Rename')} onClick={() => setEditing({ id: w.id, title: w.title })}><Pencil className="size-3" /></Button><Button size="icon" variant="ghost" className="size-6" aria-label={T('删除', 'Delete')} onClick={() => del(w)}><Trash2 className="size-3" /></Button></>))}</div>}
    </Card>
    <Card title={T('显示方式', 'Display')}>
      <Row label={T('缩放', 'Scaling')}><Seg value={p.fit} options={[['cover', T('填充', 'Fill')], ['contain', T('适应', 'Fit')], ['center', T('居中', 'Center')], ['tile', T('平铺', 'Tile')]]} onChange={v => void set({ fit: v })} /></Row>
      <Row label={T('图片位置', 'Position')}><Seg value={p.position} options={[['center', T('中', 'Center')], ['top', T('上', 'Top')], ['bottom', T('下', 'Bottom')], ['left', T('左', 'Left')], ['right', T('右', 'Right')]]} onChange={v => void set({ position: v })} /></Row>
      <Row label={T('自动切换', 'Auto-rotate')} hint={p.rotate !== 'off' ? T(`已选 ${p.rotateSet.length} 张；勾选壁纸卡片上的方框加入轮换`, `${p.rotateSet.length} selected; tick wallpapers to include them`) : T('仅在桌面打开时切换', 'Only while the desktop is open')}><Seg value={p.rotate} options={[['off', T('关闭', 'Off')], ['hourly', T('每小时', 'Hourly')], ['daily', T('每天', 'Daily')]]} onChange={v => void set({ rotate: v })} /></Row>
    </Card>
  </div>;
}

function AccountPane({ zh }: { zh: boolean }) {
  const T = (a: string, b: string) => zh ? a : b; const navigate = useNavigate();
  const { data: session } = useSession(); const { data: profile } = useProfile(); const { data: roles = [] } = useRoles(); const { avatar } = useWallpaperMutations(); const input = useRef<HTMLInputElement>(null);
  const role = roles.includes('super_admin') ? 'super_admin' : roles.includes('admin') ? 'admin' : 'user';
  const name = profile?.display_name || session?.user.email?.split('@')[0] || '—';
  return <div className="space-y-4"><Card title={T('登录信息', 'Signed-in account')}>
    <div className="flex items-center gap-4"><span className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted text-xl font-semibold">{profile?.avatar_url ? <img src={profile.avatar_url} alt="" className="size-full object-cover" /> : name.slice(0, 1).toUpperCase()}</span><div className="min-w-0"><p className="truncate font-medium">{name}</p><p className="truncate text-sm text-muted-foreground">{session?.user.email ?? profile?.email ?? '—'}</p><p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground"><span className={`size-2 rounded-full ${session ? 'bg-primary' : 'bg-muted-foreground'}`} />{session ? T('已登录', 'Signed in') : T('未登录', 'Signed out')} · {ROLE_LABELS[role] ?? role}</p></div></div>
    <div className="flex flex-wrap gap-2 pt-2"><Button size="sm" variant="outline" disabled={avatar.isPending} onClick={() => input.current?.click()}><Upload />{avatar.isPending ? T('上传中…', 'Uploading…') : T('更换头像', 'Change photo')}</Button><Button size="sm" variant="outline" onClick={async () => { const { error } = await supabase.auth.signOut(); if (error) { toast.error(error.message); return; } await navigate({ to: '/login' }); }}><LogOut />{T('退出登录', 'Sign out')}</Button></div>
    <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={e => { const f = e.target.files?.[0]; e.target.value = ''; if (f) avatar.mutate(f, { onSuccess: () => toast.success(T('头像已更新', 'Photo updated')), onError: er => toast.error(er.message === 'size' ? T('头像不能超过 5MB', 'Photo must be under 5MB') : er.message === 'type' ? T('仅支持 JPG、PNG、WebP', 'Only JPG, PNG and WebP') : er.message) }); }} />
  </Card></div>;
}

function DataPane({ p, save, zh, setConfirm }: { p: DesktopPreferences; save: Save; zh: boolean; setConfirm: (c: Confirm) => void }) {
  const T = (a: string, b: string) => zh ? a : b; const input = useRef<HTMLInputElement>(null);
  const exportFile = () => { const blob = new Blob([JSON.stringify(exportSettings(p), null, 2)], { type: 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `toolbox-desktop-settings-${new Date().toISOString().slice(0, 10)}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); };
  const importFile = async (f: File) => { if (f.size > 200_000) { toast.error(T('文件过大', 'File too large')); return; } const r = parseSettingsImport(await f.text()); if (!r.ok) { toast.error(r.error === 'unsupported-version' ? T('不支持的配置版本', 'Unsupported settings version') : T('不是有效的桌面设置文件', 'Not a valid desktop settings file')); return; } setConfirm({ title: T('导入这份设置？', 'Import these settings?'), body: T('将替换当前桌面显示设置，不会修改任何业务数据。', 'Current desktop display settings will be replaced. No business data is changed.'), run: () => save(r.settings).then(() => { toast.success(T('设置已导入', 'Settings imported')); }) }); };
  const reset = (title: string, patch: Partial<DesktopPreferences>) => setConfirm({ title, body: T('此操作只影响桌面显示设置。', 'This only affects desktop display settings.'), run: () => save(patch).then(() => { toast.success(T('已恢复默认', 'Restored')); }) });
  return <div className="space-y-4"><Card title={T('备份', 'Backup')} desc={T('导出文件只包含显示设置，不含密码、令牌、密钥或私人文件。', 'Exports contain display settings only — no passwords, tokens, keys or private files.')}>
    <Row label={T('导出桌面设置', 'Export settings')}><Button size="sm" variant="outline" onClick={exportFile}><Download />JSON</Button></Row>
    <Row label={T('从文件导入设置', 'Import settings')} hint={T('导入前会验证格式和版本', 'Format and version are checked first')}><Button size="sm" variant="outline" onClick={() => input.current?.click()}><FileUp />{T('选择文件', 'Choose file')}</Button></Row>
    <input ref={input} type="file" accept="application/json,.json" className="hidden" onChange={e => { const f = e.target.files?.[0]; e.target.value = ''; if (f) void importFile(f); }} />
  </Card><Card title={T('恢复默认', 'Reset')}>
    <Row label={T('恢复全部桌面设置', 'Reset all desktop settings')} hint={T('天气城市保持不变', 'Weather city is kept')}><Button size="sm" variant="outline" onClick={() => reset(T('恢复全部桌面设置？', 'Reset all desktop settings?'), { ...DEFAULT_DESKTOP, city: p.city })}>{T('恢复', 'Reset')}</Button></Row>
    <Row label={T('仅重置 Dock', 'Reset Dock only')}><Button size="sm" variant="outline" onClick={() => reset(T('重置 Dock 设置？', 'Reset Dock settings?'), defaultsFor(DOCK_KEYS))}>{T('重置', 'Reset')}</Button></Row>
    <Row label={T('仅重置壁纸', 'Reset wallpaper only')}><Button size="sm" variant="outline" onClick={() => reset(T('重置壁纸设置？', 'Reset wallpaper settings?'), defaultsFor(WALLPAPER_KEYS))}>{T('重置', 'Reset')}</Button></Row>
  </Card></div>;
}
