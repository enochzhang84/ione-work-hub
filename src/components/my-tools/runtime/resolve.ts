/** Maps source `app:*` keys to runtime modules ported into this app. Anything else is reported as not yet migrated. */
import { getConverterConfig } from '@/lib/my-tools/runtime/converters';
import { getCalculatorConfig } from '@/lib/my-tools/runtime/calculators';
import { IMAGE_KEYS, PDF_KEYS, CURRENCY_KEYS, TEXT_KEYS, DEV_KEYS, TIME_KEYS, SIMPLE_KEYS } from './runtime-keys';
export type RuntimeKind = 'converter' | 'calculator' | 'text' | 'dev' | 'time' | 'simple' | 'file-hash' | 'image' | 'pdf' | 'currency' | 'bible-cuv' | 'bible-cunp' | 'bible-kjv' | 'automotive' | 'c1-practice' | 'c1-exam' | 'useragent' | 'network-lookup';
export type Resolution =
  | { type: 'runtime'; kind: RuntimeKind; key: string }
  | { type: 'external'; url: string }
  | { type: 'route'; url: '/app/tools' | '/app/tools/photo-wall' | '/my-tools' | '/my-tools/pc-builder' | '/my-tools/c1-practice' | '/my-tools/nas-builder' | '/my-tools/network-builder' }
  | { type: 'pending'; module: string; reason: 'database' | 'service' | 'module' | 'key'; detail?: string }
  | { type: 'none' };

const RUNTIME: RuntimeKind[] = ['converter', 'calculator', 'text', 'dev', 'time', 'simple'];
const NEEDS_DATA = ['exam', 'drive-c1', 'drive-c1-mock', 'drive-c1-bank', 'drive-ab-air-brake', 'drive-ab-combination-vehicle', 'drive-ab-commercial-driver'];
const NEEDS_SERVICE = ['ai', 'net'];
const DIRECT = ['bible-cuv','bible-cunp','bible-kjv','automotive'] as const;

export function resolveTool(link: string | null, externalUrl: string | null): Resolution {
  if (link?.startsWith('app:')) {
    const [, group = '', ...rest] = link.split(':');
    const key = rest.join(':');
    if (group === 'file-hash') return { type: 'runtime', kind: 'file-hash', key: '' };
    if ((DIRECT as readonly string[]).includes(group)) return { type: 'runtime', kind: group as RuntimeKind, key: '' };
    if (group === 'photo-wall') return { type: 'pending', module: group, reason: 'database', detail: 'Source Photo Wall records and storage are not connected; the original workspace photo tool is independent.' };
    if (group === 'image' || group === 'pdf' || group === 'currency') {
      const keys: readonly string[] = group === 'image' ? IMAGE_KEYS : group === 'pdf' ? PDF_KEYS : CURRENCY_KEYS;
      return keys.includes(key) ? { type:'runtime', kind:group, key } : {type:'pending',module:group,reason:'key',detail:`No upstream configuration exists for ${key || '(empty key)'}.`};
    }
    if ((RUNTIME as string[]).includes(group) && key) {
      if ((group === 'converter' && !getConverterConfig(key)) || (group === 'calculator' && !getCalculatorConfig(key))) return {type:'pending',module:group,reason:'key',detail:`No upstream configuration exists for ${key}.`};
      const supported:readonly string[]|undefined=group==='text'?TEXT_KEYS:group==='dev'?DEV_KEYS:group==='time'?TIME_KEYS:group==='simple'?SIMPLE_KEYS:undefined;
      if(supported&&!supported.includes(key))return {type:'pending',module:group,reason:'key',detail:`No upstream configuration exists for ${key}.`};
      return { type: 'runtime', kind: group as RuntimeKind, key };
    }
    if(group==='net'&&key==='useragent')return {type:'runtime',kind:'useragent',key:''};
    if(group==='net'&&(key==='ip'||key==='dns'))return {type:'runtime',kind:'network-lookup',key};
    if (group === 'drive-c1-bank') return {type:'runtime',kind:'c1-practice',key:''};
    if (group === 'drive-c1') return {type:'runtime',kind:'c1-exam',key:'theory'};
    if (group === 'drive-c1-mock') return {type:'runtime',kind:'c1-exam',key:'hub'};
    if (group === 'exam' && key === 'c1_signs') return {type:'runtime',kind:'c1-exam',key:'signs'};
    if (NEEDS_DATA.includes(group)) return { type: 'pending', module: group, reason: 'database', detail:'Imported exam data is staff-only. Timed exam and attempt storage are not adapted; use C1 question practice as an administrator. Permissions were not broadened.' };
    if (NEEDS_SERVICE.includes(group)) return { type: 'pending', module: group, reason: 'service', detail:group==='ai'?'Source AI runtime is not restored: protected service-denial state and safe request handling require an authorized adapter; source-only configurations are not working services.':'Source network lookup endpoint is absent; no unrestricted proxy was created.' };
    if (group === 'solution-builder') return {type:'pending',module:group,reason:'database',detail:'Products and rules are imported with staff-only access; the source solution save/share tables and frontend adapters are absent.'};
    return { type: 'pending', module: group, reason: 'module' };
  }
  const url = externalUrl ?? link;
  if (url === '/app/tools' || url === '/app/tools/photo-wall' || url === '/my-tools') return {type:'route',url};
  if(url === '/tools/solution-builder/pc')return {type:'route',url:'/my-tools/pc-builder'};
  if(url === '/tools/solution-builder/nas')return {type:'route',url:'/my-tools/nas-builder'};
  if(url === '/tools/solution-builder/home-network')return {type:'route',url:'/my-tools/network-builder'};
  if(url === '/dmv/c1/question-bank')return {type:'route',url:'/my-tools/c1-practice'};
  if (url?.startsWith('/')) return {type:'pending',module:'route',reason:'module',detail:`The source route ${url} has no verified target equivalent.`};
  if (url && /^https:\/\//i.test(url)) return { type: 'external', url };
  return { type: 'none' };
}
