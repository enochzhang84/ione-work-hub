import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { Image, Palette, Languages, Dock, User, Check, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useLanguage } from '@/i18n';
import { WALLPAPERS } from './wallpapers';
import { DEFAULT_DESKTOP, type DesktopPreferences } from '@/lib/desktop/preferences';

export function DesktopSettings({ preferences: p, save }: { preferences: DesktopPreferences; save: (patch: Partial<DesktopPreferences>) => void }) {
  const { language, setLanguage } = useLanguage(); const zh = language === 'zh-CN';
  const [tab, setTab] = useState('wallpaper'); const [city, setCity] = useState(p.city);
  const tabs = [{ id:'wallpaper', icon:Image, label:zh?'桌面与壁纸':'Desktop & wallpaper' },{id:'theme',icon:Palette,label:zh?'外观主题':'Appearance'},{id:'language',icon:Languages,label:zh?'语言':'Language'},{id:'dock',icon:Dock,label:zh?'Dock 设置':'Dock'},{id:'account',icon:User,label:zh?'账户':'Account'}];
  return <div className="flex min-h-full flex-col sm:flex-row"><nav className="flex gap-1 overflow-x-auto border-b border-border bg-muted/30 p-3 sm:w-48 sm:shrink-0 sm:flex-col sm:border-b-0 sm:border-r">{tabs.map(t=><Button key={t.id} variant={tab===t.id?'secondary':'ghost'} className="shrink-0 justify-start text-xs" onClick={()=>setTab(t.id)}><t.icon className="size-4" />{t.label}</Button>)}</nav><div className="min-w-0 flex-1 p-5">
    <h2 className="mb-6 text-lg font-semibold">{tabs.find(t=>t.id===tab)?.label}</h2>
    {tab==='wallpaper' && <><div className="grid grid-cols-2 gap-3">{WALLPAPERS.map(w=><Button key={w.id} variant="outline" className="relative flex h-auto flex-col overflow-hidden p-0" onClick={()=>save({wallpaper:w.id})}>{w.image?<img src={w.image} alt={w.title} loading="lazy" width={1920} height={1088} className="aspect-video w-full object-cover"/>:<span className="aspect-video w-full bg-surface"/>}<span className="flex w-full items-center justify-between p-2 text-xs">{w.title}{p.wallpaper===w.id?<Check className="size-3"/>:null}</span></Button>)}</div><div className="mt-5 flex flex-wrap gap-1">{(['cover','contain','center'] as const).map(f=><Button key={f} size="sm" variant={p.fit===f?'secondary':'ghost'} onClick={()=>save({fit:f})}>{f==='cover'?(zh?'填充':'Cover'):f==='contain'?(zh?'完整显示':'Contain'):(zh?'居中':'Center')}</Button>)}</div><div className="mt-6 flex gap-2"><Button size="sm" variant="outline" onClick={()=>save({wallpaper:DEFAULT_DESKTOP.wallpaper,fit:'cover'})}><RotateCcw/>{zh?'恢复默认':'Restore default'}</Button><Button size="sm" variant="outline" disabled>{zh?'上传壁纸（未配置存储）':'Upload (storage unavailable)'}</Button></div></>}
    {tab==='theme' && <div className="flex flex-wrap gap-2">{(['light','dark','system'] as const).map(theme=><Button key={theme} variant={p.theme===theme?'secondary':'outline'} onClick={()=>save({theme})}>{theme==='light'?(zh?'浅色':'Light'):theme==='dark'?(zh?'深色':'Dark'):(zh?'跟随系统':'System')}</Button>)}</div>}
    {tab==='language' && <div className="flex gap-2"><Button variant={zh?'outline':'secondary'} onClick={()=>setLanguage('en')}>English</Button><Button variant={zh?'secondary':'outline'} onClick={()=>setLanguage('zh-CN')}>中文</Button></div>}
    {tab==='dock' && <div className="space-y-6"><label className="block text-sm">{zh?'图标大小':'Icon size'} · {p.dockSize}px<input aria-label={zh?'Dock 图标大小':'Dock icon size'} type="range" min="40" max="56" value={p.dockSize} onChange={e=>save({dockSize:Number(e.target.value)})} className="mt-3 w-full"/></label><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={p.magnify} onChange={e=>save({magnify:e.target.checked})}/>{zh?'悬停放大':'Magnification'}</label></div>}
    {tab==='account' && <Button asChild variant="outline"><Link to="/app/settings">{zh?'账户设置':'Account settings'}</Link></Button>}
    <div className="mt-8 border-t border-border pt-5"><label className="mb-2 block text-xs text-muted-foreground" htmlFor="weather-city">{zh?'天气城市':'Weather city'}</label><form className="flex gap-2" onSubmit={e=>{e.preventDefault();save({city:city.trim()});}}><Input id="weather-city" value={city} onChange={e=>setCity(e.target.value)} placeholder={zh?'例如 Los Angeles':'e.g. Los Angeles'}/><Button type="submit" variant="outline">{zh?'保存':'Save'}</Button></form></div>
  </div></div>;
}