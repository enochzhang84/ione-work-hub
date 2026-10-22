import type { DockTarget } from './dock-policy';

type Site = { key: string; id: string; source: 'public' | 'user'; url: string };
type Tool = { slug: string; route: string | null };
type Quick = { id: string; item_type: string; item_id: string | null };
export type LaunchHistory = { kind: 'resource' | 'software' | 'tool'; id: string };
/** Keep the clicked source authoritative; one activation has one existing history owner. */
export function launchHistory(target: DockTarget, sites: Site[], tools: Tool[], quick: Quick[]): LaunchHistory | null {
  if (target.source === 'running') return null;
  const shortcut = target.source === 'quick' ? quick.find(q => q.id === target.id) : undefined;
  const selectedSite = target.source === 'site' ? sites.find(s => s.key === target.id)
    : shortcut?.item_type === 'website' ? sites.find(s => s.id === shortcut.item_id) : undefined;
  const selectedTool = target.source === 'tool' ? tools.find(t => t.slug === target.id)
    : shortcut?.item_type === 'tool' ? tools.find(t => t.slug === shortcut.item_id || t.route === target.route) : undefined;
  if (selectedSite) return { kind: selectedSite.source === 'public' ? 'resource' : 'software', id: selectedSite.source === 'public' ? selectedSite.id : selectedSite.key };
  if (selectedTool) return { kind: 'tool', id: selectedTool.slug };
  if (target.source === 'site') return null;
  let slug: string | undefined;
  const match = target.route?.match(/^\/app\/tools\/([^/?#]+)\/?(?:[?#].*)?$/)?.[1];
  try { slug = match ? decodeURIComponent(match) : undefined; } catch { return null; }
  const tool = tools.find(t => t.slug === slug || (t.route !== null && t.route === target.route));
  if (tool) return { kind: 'tool', id: tool.slug };
  const site = sites.find(s => s.url === target.route);
  return site ? { kind: site.source === 'public' ? 'resource' : 'software', id: site.source === 'public' ? site.id : site.key } : null;
}