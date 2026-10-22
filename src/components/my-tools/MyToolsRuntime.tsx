import { Component, type ReactNode } from 'react';
import { Link } from '@tanstack/react-router';
import { ExternalLink, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ToolRuntime } from './runtime/ToolRuntime';
import { resolveTool } from './runtime/resolve';
import type { PublicItem } from '@/lib/my-tools/catalog-policy';

class RuntimeBoundary extends Component<{children:ReactNode;zh:boolean},{error:string|null}> {
  override state:{error:string|null}={error:null};
  static getDerivedStateFromError(error:Error){return {error:error.message};}
  override render(){if(this.state.error)return <div role="alert" className="p-6 text-sm text-destructive"><p>{this.props.zh?'工具加载失败':'Tool failed to load'}</p><p className="mt-2 break-words">{this.state.error}</p><Button variant="outline" className="mt-4" onClick={()=>this.setState({error:null})}><RotateCcw/>{this.props.zh?'重试':'Retry'}</Button></div>;return this.props.children;}
}
export function MyToolsRuntime({item,zh}:{item:PublicItem;zh:boolean}){
  const r=resolveTool(item.link_url,item.external_url);
  if(r.type==='runtime')return <RuntimeBoundary key={`${r.kind}:${r.key}`} zh={zh}><ToolRuntime kind={r.kind} toolKey={r.key}/></RuntimeBoundary>;
  if(r.type==='route')return <div className="py-16 text-center"><Button asChild><Link to={r.url}><ExternalLink/>{zh?'打开工具页面':'Open tool page'}</Link></Button></div>;
  if(r.type==='external')return <div className="py-16 text-center"><Button asChild><a href={r.url} target="_blank" rel="noopener noreferrer"><ExternalLink/>{zh?'打开外部网站':'Open website'}</a></Button></div>;
  if(r.type==='pending')return <div className="mx-auto max-w-lg py-16 text-center text-sm"><p className="font-medium">{zh?'此工具尚未具备运行条件':'This tool is not ready to run'}</p><p className="mt-3 text-muted-foreground">{r.detail ?? (zh?`模块「${r.module}」尚未接入。`:`Module "${r.module}" has not been connected.`)}</p></div>;
  return <p className="py-16 text-center text-sm text-muted-foreground">{zh?'此工具没有配置运行入口。':'No runtime entry is configured.'}</p>;
}