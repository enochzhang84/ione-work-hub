import { useServerFn } from '@tanstack/react-start';
import { lookupMyToolsDns, lookupMyToolsIp } from '@/lib/my-tools/network.functions';
import { dnsLookupInput, ipLookupInput } from '@/lib/my-tools/network-policy';
import { CopyIconBtn, KV, LookupTool } from './LookupTool';

/** Source network lookup presentation, with bounded provider-only calls. */
export function NetworkLookup({ toolKey }: { toolKey: string }) {
  const lookupIp = useServerFn(lookupMyToolsIp);
  const lookupDns = useServerFn(lookupMyToolsDns);
  if (toolKey === 'ip') return <LookupTool title="IP 地址查询" icon="🌐" fields={[{ key: 'ip', label: 'IP 地址', placeholder: '8.8.8.8' }]} run={values => lookupIp({ data: ipLookupInput.parse({ ip: values['ip'] }) })} render={row => <KV items={[
    ['IP', row.ip], ['类型', row.type], ['国家', row.country], ['省 / 州', row.region], ['城市', row.city], ['经纬度', row.latitude != null && row.longitude != null ? `${row.latitude}, ${row.longitude}` : null], ['时区', row.timezone], ['ISP', row.isp], ['组织', row.org], ['ASN', row.asn],
  ]} />} />;
  return <LookupTool title="DNS 记录查询" icon="🧭" fields={[{ key: 'domain', label: '域名', placeholder: 'example.com' }]} run={values => lookupDns({ data: dnsLookupInput.parse({ domain: values['domain'] }) })} render={row => <div className="space-y-4">{row.results.map(record => <section key={record.type}><h3 className="text-sm font-semibold text-primary">{record.type}</h3>{record.unavailable ? <p role="alert" className="text-sm text-destructive">查询暂不可用 / Lookup unavailable</p> : record.status !== 0 ? <p className="text-sm text-muted-foreground">DNS 状态 / Status: {record.status}</p> : record.answers.length ? <ul className="space-y-1 text-sm">{record.answers.map((answer, index) => <li key={index} className="flex items-center gap-2"><span className="min-w-0 break-all font-mono">{answer.value}</span><span className="shrink-0 text-xs text-muted-foreground">TTL {answer.ttl}</span><CopyIconBtn text={answer.value} /></li>)}</ul> : <p className="text-sm text-muted-foreground">无记录 / No records</p>}</section>)}</div>} />;
}