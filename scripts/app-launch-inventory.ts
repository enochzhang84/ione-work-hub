import { readFileSync, writeFileSync } from 'node:fs';
import { resolveTool } from '../src/components/my-tools/runtime/resolve';
import { toPublicCatalog } from '../src/lib/my-tools/catalog-policy';
import { APP_ROUTES, resolveAppLaunch } from '../src/lib/desktop/app-launch-policy';
import { SYSTEM_ROUTES } from '../src/lib/desktop/dock-policy';
import { DEFAULT_QUICK_APPS } from '../src/hooks/use-web-directory';
// Offline report generator. Owner snapshots stay in /tmp; only display-safe inventory is emitted.
const [input, output] = process.argv.slice(2);
if (!input || !output) throw Error('Input and output paths required');
const data=JSON.parse(readFileSync(input,'utf8'));
const rows:Array<Record<string,string|boolean>>=[];
const origin='https://lionetools.app';
function add(source:string,id:string,title:string,route:string|null,explicitAdmin=false,evidence='src/lib/desktop/app-launch-policy.ts') {
  const r=resolveAppLaunch(route,origin,explicitAdmin);
  rows.push({source,id,title,route:route??'',app_id:r.mode==='window'?r.app:r.mode==='external'?`external:${r.route}`:r.mode==='admin'?`admin:${r.route}`:id,mode:r.mode,reason:r.mode==='unavailable'?r.reason:'',evidence,verification:'接线/源码核对；未逐项完整功能验收'});
}
const page=data.user_data.find((r:any)=>r.kind==='lioneapps.my-tools.page'&&r.fields?.slug==='tools');
if(!page)throw Error('Missing real imported catalog page');
const catalog=toPublicCatalog(page,data.user_data.filter((r:any)=>r.fields?.page_id===page.id));
for(const item of catalog.items){
  const r=resolveTool(item.link_url,item.external_url);const group=catalog.items.some(child=>child.parent_id===item.id);
  const record={source:'my-tools',id:item.id,title:item.title,route:item.link_url??item.external_url??'',app_id:`mytool:${item.id}`,mode:r.type,reason:'',evidence:'src/components/my-tools/runtime/resolve.ts; src/components/my-tools/runtime/ToolRuntime.tsx',verification:'接线/源码核对；未逐项完整功能验收',group};
  if(r.type==='runtime'){record.mode='window';record.evidence+=`; ${r.kind}:${r.key}`;}
  if(r.type==='pending')record.reason=r.detail??`${r.module}: ${r.reason}`;
  if(r.type==='none')record.reason='No runtime entry is configured';
  if(r.type==='route'||r.type==='external'){const target=resolveAppLaunch(r.url,origin);record.mode=target.mode;record.app_id=target.mode==='window'?target.app:`external:${r.url}`;}
  if(group){record.mode='group';record.reason='分类/父级容器，不统计为独立 APP；原运行配置保留';}
  rows.push(record);
}
for(const t of data.tools)add('workspace-tool',t.id,t.name_zh??t.name,t.route??`/app/tools/${t.slug}`,false,'src/components/apps/WorkspaceTool.tsx; src/components/tools/registry.tsx');
for(const s of data.resources)add('public-site',s.id,s.name,s.url,false,'src/components/webdirectory/site-tile.tsx');
for(const s of data.user_resources.filter((r:any)=>!r.is_hidden))add('personal-site',s.id,s.name,s.url,false,'src/components/webdirectory/site-tile.tsx');
for(const a of data.user_quick_apps)add('stored-shortcut',a.id,a.name_zh??a.name,a.item_type==='system_page'&&['/my-tools','/admin/my-tools'].includes(a.url)?'/my-tools':a.url,a.item_type==='system_page'&&a.item_id==='admin','src/components/webdirectory/quick-apps.tsx');
for(const a of DEFAULT_QUICK_APPS)add('fallback-shortcut',`builtin:${a.item_id}`,a.name_zh,a.url,false,'src/components/webdirectory/quick-apps.tsx');
for(const [app,route] of Object.entries(SYSTEM_ROUTES))add('system',app,app,route);
for(const [route,app] of Object.entries(APP_ROUTES))if(app!=='desktop'&&!(app in SYSTEM_ROUTES))add('independent-app',app,app,route,false,'src/components/desktop/DesktopAppView.tsx');
add('explicit-admin','builtin:admin','后台管理','/admin',true,'src/components/webdirectory/quick-apps.tsx');
const runtimeFiles:Record<string,string>={converter:'UnitConverter',calculator:'Calculator',text:'TextTool',dev:'DevTool',time:'TimeTool',simple:'SimpleTool','file-hash':'FileHashTool',image:'ImageTool',pdf:'PdfTool',currency:'CurrencyConverter','bible-cuv':'BibleCUV','bible-cunp':'BibleCUNP','bible-kjv':'BibleKJV',automotive:'AutomotiveHub','c1-practice':'C1Practice','c1-exam':'C1Exam',useragent:'UserAgentTool','network-lookup':'NetworkLookup'};
const appFiles:Record<string,string>={ai:'src/components/apps/AiAssistant.tsx',tools:'src/components/apps/AllTools.tsx',data:'src/components/apps/MyData.tsx',templates:'src/components/apps/Templates.tsx','photo-wall':'src/components/apps/PhotoWallHome.tsx / PhotoWallEditor.tsx','pc-builder':'src/components/my-tools/runtime/PcBuilder.tsx','nas-builder':'src/components/my-tools/runtime/NasBuilder.tsx','network-builder':'src/components/my-tools/runtime/NetworkBuilder.tsx','c1-practice':'src/components/my-tools/runtime/C1Practice.tsx','c1-exam':'src/components/my-tools/runtime/C1Exam.tsx',directory:'src/components/webdirectory/WebDirectory.tsx',common:'src/components/webdirectory/software-workspace.tsx',favorites:'src/components/webdirectory/software-workspace.tsx',recent:'src/components/webdirectory/software-workspace.tsx',drive:'src/components/desktop/DesktopShell.tsx（私人云盘占位）',settings:'src/components/desktop/DesktopSettings.tsx',account:'src/components/desktop/AccountPage.tsx','my-tools':'src/components/my-tools/MyToolsBrowser.tsx'};
for(const r of rows){
  r.component=r.source==='my-tools'&&r.mode==='window'?`src/components/my-tools/runtime/${runtimeFiles[String(r.evidence).split('; ').at(-1)?.split(':')[0]??'']??'ToolRuntime'}.tsx`:r.mode==='external'?'无嵌入组件；浏览器新标签':r.mode==='window'?appFiles[String(r.app_id)]??'src/components/apps/WorkspaceTool.tsx; src/components/tools/registry.tsx':r.mode==='group'?'src/components/my-tools/MyToolsBrowser.tsx':'src/components/my-tools/MyToolsRuntime.tsx（未接入状态，不是假APP）';
  r.layout=r.mode==='window'?'桌面只渲染 APP 内容；原 URL 保留原布局':r.mode==='external'?'新标签；未嵌入或绕过限制':'非独立应用内容';
  if(r.source==='explicit-admin'){r.component='src/routes/_authenticated/admin.tsx';r.layout='仅明确选择后台入口；沿用原鉴权';r.verification='本人现有 super_admin 会话：明确选择后进入 /admin；旧两项管理页只读显示验证';}
  if(r.source==='workspace-tool')r.verification=String(r.route).includes('percentage-calculator')?'本人现有会话：输入10和300输出30；单实例及窗口操作通过':'本人现有会话：独立窗口非空显示验证；未完整功能验收';
  if(r.source==='my-tools'&&r.id==='ab388928-fe10-4d9d-a441-323fe33e23e4')r.verification='本人现有会话：输入JSON并格式化；两文本区结果验证通过';
  if(r.source==='independent-app'&&['pc-builder','nas-builder','network-builder','c1-practice'].includes(String(r.id)))r.verification='本人现有会话：既有权限下窗口显示验证；不保存、不分享、不交卷；未完整业务验收';
  if(r.source==='independent-app'&&r.id==='ai')r.verification='原输入发送与固定回复本地状态验证；没有真实模型服务；非AI能力验收';
}
const modes:Record<string,number>={};for(const r of rows)modes[String(r.mode)]=(modes[String(r.mode)]??0)+1;
const leaf=catalog.items.filter(i=>!catalog.items.some(child=>child.parent_id===i.id));
const summary={rows:rows.length,catalogRows:catalog.items.length,catalogGroups:catalog.items.length-leaf.length,modes,uniqueWindowApps:new Set(rows.filter(r=>r.mode==='window').map(r=>r.app_id)).size,uniqueExternalUrls:new Set(rows.filter(r=>r.mode==='external').map(r=>r.app_id)).size,workspaceTools:data.tools.length,publicSites:data.resources.length,personalSites:data.user_resources.filter((r:any)=>!r.is_hidden).length,storedShortcuts:data.user_quick_apps.length};
writeFileSync(output+'.json',JSON.stringify({summary,rows},null,2));
const keys=['source','id','title','route','app_id','mode','group','component','layout','reason','evidence','verification'];const quote=(v:unknown)=>'"'+String(v??'').replaceAll('"','""')+'"';
writeFileSync(output+'.csv','\uFEFF'+keys.map(quote).join(',')+'\n'+rows.map(r=>keys.map(k=>quote(r[k])).join(',')).join('\n'));
const visibleIds=new Set(catalog.items.map(i=>i.id));
const rawItems=data.user_data.filter((r:any)=>r.kind==='lioneapps.my-tools.item');
const rawRows=rawItems.map((r:any)=>{const f=r.fields;const target=resolveTool(f.link_url??null,f.external_url??null);return {source_id:f.source_id??r.id,title:f.title??'',page_id:f.page_id??'',category_id:f.category_id??'',parent_id:f.parent_id??'',link:f.link_url??f.external_url??'',visible_catalog:visibleIds.has(r.id),resolver:target.type,reason:visibleIds.has(r.id)?target.type==='pending'?`${target.module}: ${target.reason}`:target.type==='none'?'没有打开配置':'接线不等于完整功能验收':'不在现有 tools 页目录范围；保留原记录，不扩大服务读取范围',evidence:'src/lib/my-tools/catalog.functions.ts; src/components/my-tools/runtime/resolve.ts'};});
writeFileSync(output+'-raw-228.csv','\uFEFF'+['source_id','title','page_id','category_id','parent_id','link','visible_catalog','resolver','reason','evidence'].map(quote).join(',')+'\n'+rawRows.map((r:any)=>['source_id','title','page_id','category_id','parent_id','link','visible_catalog','resolver','reason','evidence'].map(k=>quote(r[k])).join(',')).join('\n'));
console.log(JSON.stringify({...summary,rawCatalogRows:rawRows.length,notInVisibleToolsCatalog:rawRows.filter((r:any)=>!r.visible_catalog).length}));