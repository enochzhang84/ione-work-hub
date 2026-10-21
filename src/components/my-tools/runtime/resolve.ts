/** Maps source `app:*` keys to runtime modules ported into this app. Anything else is reported as not yet migrated. */
export type RuntimeKind = 'converter' | 'calculator' | 'text' | 'dev' | 'time' | 'simple' | 'file-hash';
export type Resolution =
  | { type: 'runtime'; kind: RuntimeKind; key: string }
  | { type: 'external'; url: string }
  | { type: 'pending'; module: string; reason: 'database' | 'service' | 'module' }
  | { type: 'none' };

const RUNTIME: RuntimeKind[] = ['converter', 'calculator', 'text', 'dev', 'time', 'simple'];
const NEEDS_DATA = ['exam', 'drive-c1', 'drive-c1-mock', 'drive-c1-bank', 'drive-ab-air-brake', 'drive-ab-combination-vehicle', 'drive-ab-commercial-driver', 'bible-cuv', 'bible-cunp', 'bible-kjv'];
const NEEDS_SERVICE = ['ai', 'currency', 'net'];

export function resolveTool(link: string | null, externalUrl: string | null): Resolution {
  if (link?.startsWith('app:')) {
    const [, group = '', ...rest] = link.split(':');
    const key = rest.join(':');
    if (group === 'file-hash') return { type: 'runtime', kind: 'file-hash', key: '' };
    if ((RUNTIME as string[]).includes(group) && key) return { type: 'runtime', kind: group as RuntimeKind, key };
    if (NEEDS_DATA.includes(group)) return { type: 'pending', module: group, reason: 'database' };
    if (NEEDS_SERVICE.includes(group)) return { type: 'pending', module: group, reason: 'service' };
    return { type: 'pending', module: group, reason: 'module' };
  }
  const url = externalUrl ?? link;
  if (url && /^https:\/\//i.test(url)) return { type: 'external', url };
  return { type: 'none' };
}
