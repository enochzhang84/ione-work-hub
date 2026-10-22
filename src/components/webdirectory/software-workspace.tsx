import { Link, useNavigate } from "@tanstack/react-router";
import { Clock, LayoutGrid, Star } from "lucide-react";
import { useState, type ReactNode } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ToolIcon } from "@/components/toolbox/icon";
import { LaunchTile, type LaunchAction } from "./launch-tile";
import { SiteIcon } from "./site-icon";
import { useResourceCategories, useResourceFavorites, useResourceHistory, useResources, useToggleResourceFavorite, useTrackResourceVisit } from "@/hooks/use-resources";
import { useCommonSoftware, useRecordSoftwareLaunch, useSetCommonSoftware, useSoftwareLaunches } from "@/hooks/use-software-workspace";
import { useDirectorySites, type DirectorySite } from "@/hooks/use-web-directory";
import { useFavorites, useRecents, useToggleFavorite, useTools, useTrackUsage } from "@/hooks/use-workspace";
import { useLanguage, useT } from "@/i18n";
import { sortUsage } from "@/lib/workspace-policy";
import { sourceFor, useDock } from '@/hooks/use-dock';
import { useDockLabels } from '@/lib/desktop/dock-labels';
import { useAppLauncher } from '@/hooks/use-app-launcher';
import { isPlainLaunch } from '@/lib/desktop/app-launch-policy';

export function SoftwareWorkspace({ view }: { view?: "common" | "favorites" | "recent" }) {
  const launcher=useAppLauncher();
  const navigate = useNavigate();
  const dock=useDock();const l=useDockLabels();
  const trackTool = useTrackUsage();
  const t = useT();
  const { language } = useLanguage();
  const [sort, setSort] = useState<"recent" | "frequency">("recent");
  const common = useCommonSoftware();
  const { sites } = useDirectorySites();
  const resourcesQuery = useResources();
  const categoriesQuery = useResourceCategories();
  const favoritesQuery = useResourceFavorites();
  const historyQuery = useResourceHistory();
  const toolsQuery = useTools();
  const toolFavoritesQuery = useFavorites();
  const recentsQuery = useRecents();
  const launchesQuery = useSoftwareLaunches();
  const setCommon = useSetCommonSoftware();
  const favorite = useToggleResourceFavorite();
  const toolFavorite = useToggleFavorite();
  const track = useTrackResourceVisit();
  const record = useRecordSoftwareLaunch();
  const resources = resourcesQuery.data ?? [];
  const categories = categoriesQuery.data ?? [];
  const favorites = favoritesQuery.data ?? [];
  const tools = toolsQuery.data ?? [];
  const toolFavorites = toolFavoritesQuery.data ?? [];
  // Directory hiding is independent from common-software membership and favorites.
  const allSites: DirectorySite[] = [...sites, ...resources.filter(r => !sites.some(s => s.key === `public:${r.id}`)).map(r => ({
    key: `public:${r.id}`, id: r.id, source: "public" as const, name: r.name, url: r.url, icon_url: r.icon_url,
    category_id: r.category_id, description: r.description, tags: r.tags, is_featured: r.is_featured, order: r.sort_order,
  }))];
  const commonSites = allSites.filter(s => common.keys.includes(s.key));
  const favoriteSites = allSites.filter(s => s.source === "public" && favorites.includes(s.id));
  const favoriteTools = tools.filter(tool => toolFavorites.includes(tool.slug));
  const onError = (error: Error) => toast.error(error.message);
  const openSite = (site: DirectorySite) => {
    if (site.source === "public") track.mutate(site.id, { onError });
    else record.mutate(site.key, { onError });
  };
  const siteActions = (site: DirectorySite): LaunchAction[] => [
    { label: t("wd.open"), run: () => { if(launcher?.launchRoute(site.url,{name:site.name,icon:site.icon_url,source:sourceFor('site',site.key,site.url)}))return;window.open(site.url, "_blank", "noopener,noreferrer"); openSite(site); } },
    ...(dock?[{label:dock.isPinned(sourceFor('site',site.key,site.url))?l.unpin:l.pin,disabled:dock.pending||!dock.ready,run:()=>dock.toggle(sourceFor('site',site.key,site.url))},{label:l.info,run:()=>{const target=dock.targets.find(t=>t.appId===sourceFor('site',site.key,site.url).appId);if(target)dock.info(target);}}]:[]),
    { label: t(common.keys.includes(site.key) ? "work.removeCommon" : "work.addCommon"), run: () => setCommon.mutate({ site, added: !common.keys.includes(site.key) }, { onError }) },
    ...(site.source === "public" ? [{ label: t(favorites.includes(site.id) ? "wd.removeFav" : "wd.addFav"), run: () => favorite.mutate({ id: site.id, isFavorite: favorites.includes(site.id) }, { onError }) }] : []),
    { label: t("work.copyLink"), run: () => { void navigator.clipboard.writeText(site.url).then(() => toast.success(t("common.copied"))).catch(onError); } },
  ];
  const renderSite = (site: DirectorySite) => <LaunchTile key={site.key} name={site.name} href={site.url} source={sourceFor('site',site.key,site.url)} onOpen={() => openSite(site)} actions={siteActions(site)} icon={<SiteIcon name={site.name} url={site.url} iconUrl={site.icon_url} className="size-12 rounded-xl" />} />;

  const events = new Map<string, { count: number; at: string }>();
  for (const event of launchesQuery.data ?? []) {
    const prev = events.get(event.key);
    events.set(event.key, { count: (prev?.count ?? 0) + 1, at: !prev || event.at > prev.at ? event.at : prev.at });
  }
  const recentRows = sortUsage([
    ...(historyQuery.data ?? []).flatMap(h => {
      const site = allSites.find(s => s.source === "public" && s.id === h.resource_id);
      return site ? [{ key: site.key, name: site.name, href: site.url, at: h.visited_at, count: h.visit_count as number | null, site, icon: <SiteIcon name={site.name} url={site.url} iconUrl={site.icon_url} className="size-9 shrink-0 rounded-lg" /> }] : [];
    }),
    ...allSites.filter(s => s.source === "user" && events.has(s.key)).map(site => ({ key: site.key, name: site.name, href: site.url, at: events.get(site.key)?.at ?? "", count: events.get(site.key)?.count ?? null, site, icon: <SiteIcon name={site.name} url={site.url} iconUrl={site.icon_url} className="size-9 shrink-0 rounded-lg" /> })),
    ...tools.flatMap(tool => {
      const event = events.get(`tool:${tool.slug}`);
      const recent = (recentsQuery.data ?? []).find(r => r.tool_slug === tool.slug);
      if (!event && !recent) return [];
      return [{ key: `tool:${tool.slug}`, name: tool.name, href: tool.route??`/app/tools/${tool.slug}`, at: event?.at && event.at > (recent?.used_at ?? "") ? event.at : recent?.used_at ?? event?.at ?? "", count: event?.count ?? null, site: null, icon: <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent"><ToolIcon name={tool.icon} className="size-4" /></span> }];
    }),
  ], sort);
  const queries = [common, resourcesQuery, categoriesQuery, favoritesQuery, historyQuery, toolsQuery, toolFavoritesQuery, recentsQuery, launchesQuery];
  const failed = queries.some(q => q.isError);
  const busy = queries.some(q => q.isLoading);
  const timeAgo = (at: string) => {
    const minutes = Math.max(0, Math.round((Date.now() - new Date(at).getTime()) / 60000));
    if (minutes < 1) return t("wd.justNow");
    if (minutes < 60) return t("wd.minsAgo", { n: minutes });
    if (minutes < 1440) return t("wd.hoursAgo", { n: Math.round(minutes / 60) });
    return new Date(at).toLocaleDateString(language);
  };

  return <>
    {failed ? <div role="alert" className="mb-5 flex items-center gap-3 text-sm text-destructive">{t("work.loadError")}<Button variant="outline" size="sm" onClick={() => queries.forEach(q => { void q.refetch(); })}>{t("work.retry")}</Button></div> : null}
    <div className={view ? "software-workspace-single" : "software-workspace"} aria-busy={busy}>
      {(!view || view === "common") && <Column title={t("work.common")} icon={<LayoutGrid className="size-4" />} count={commonSites.length}>
        {busy ? <Empty icon={<LayoutGrid />} text={t("common.loading")} /> : commonSites.length ? <div className="space-y-5">{[...categories.map(c => ({ id: c.id as string | null, name: c.name })), { id: null, name: t("wd.uncategorized") }].map(category => {
          const group = commonSites.filter(s => category.id === null ? !categories.some(c => c.id === s.category_id) : s.category_id === category.id);
          return group.length ? <section key={category.id ?? "none"}><h3 className="mb-2 text-xs font-medium text-muted-foreground">{category.name}</h3><div className="software-grid">{group.map(renderSite)}</div></section> : null;
        })}</div> : <Empty icon={<LayoutGrid />} text={t("work.emptyCommon")} link={<Link to="/app/resources" className="text-xs text-primary">{t("nav.resources")}</Link>} />}
      </Column>}
      {(!view || view === "favorites") && <Column title={t("wd.favorites")} icon={<Star className="size-4" />} count={favoriteSites.length + favoriteTools.length}>
        {busy ? <Empty icon={<Star />} text={t("common.loading")} /> : favoriteSites.length || favoriteTools.length ? <div className="software-grid">{favoriteSites.map(renderSite)}{favoriteTools.map(tool => <LaunchTile key={tool.slug} name={tool.name} href={tool.route??`/app/tools/${tool.slug}`} icon={<span className="flex size-12 items-center justify-center rounded-xl bg-accent"><ToolIcon name={tool.icon} className="size-5" /></span>} actions={[{ label: t("wd.open"), run: () => { if(launcher?.launchRoute(tool.route??`/app/tools/${tool.slug}`,{name:tool.name,icon:tool.icon}))return;trackTool.mutate(tool.slug, { onError }); navigate({ to: "/app/tools/$slug", params: { slug: tool.slug } }); } }, { label: t("wd.removeFav"), run: () => toolFavorite.mutate({ slug: tool.slug, isFavorite: true }, { onError }) }]} />)}</div> : <Empty icon={<Star />} text={t("wd.noFavorites")} />}
      </Column>}
      {(!view || view === "recent") && <Column title={t("nav.recent")} icon={<Clock className="size-4" />} count={recentRows.length}>
        <div className="mb-4 flex gap-1 rounded-lg bg-muted/60 p-1" role="group" aria-label={t("nav.recent")}>
          {(["recent", "frequency"] as const).map(mode => <Button key={mode} size="sm" variant={sort === mode ? "secondary" : "ghost"} aria-pressed={sort === mode} onClick={() => setSort(mode)} className="min-w-0 flex-1 px-1 text-[11px]">{t(mode === "recent" ? "work.recent" : "work.frequency")}</Button>)}
        </div>
        {busy ? <Empty icon={<Clock />} text={t("common.loading")} /> : recentRows.length ? <ul className="space-y-1">{recentRows.map(row => <li key={row.key}>
          <Button asChild variant="ghost" className="h-auto w-full justify-start px-1.5 py-2.5"><Link data-app-launch to={row.href} {...(row.site ? { target: "_blank", rel: "noopener noreferrer" } : {})} onClick={e=>{if(isPlainLaunch(e)&&launcher?.launchRoute(row.href,{name:row.name,...(row.site?{source:sourceFor('site',row.site.key,row.site.url)}:{source:sourceFor('tool',row.key.slice(5),row.href)})})){e.preventDefault();return;}if(row.site)openSite(row.site);}}>
            {row.icon}<span className="min-w-0 flex-1"><span className="block truncate text-xs font-medium">{row.name}</span><span className="mt-1 flex flex-wrap gap-x-2 text-[10px] font-normal text-muted-foreground"><span title={row.site ? undefined : t("work.historyUnknown")}>{row.count === null ? "—" : t("work.opens", { n: row.count })}</span><time dateTime={row.at} title={new Date(row.at).toLocaleString(language)}>{timeAgo(row.at)}</time></span></span>
          </Link></Button>
        </li>)}</ul> : <Empty icon={<Clock />} text={t("wd.noRecent")} />}
      </Column>}
    </div>
  </>;
}
function Column({ title, icon, count, children }: { title: string; icon: ReactNode; count: number; children: ReactNode }) {
  return <section className="software-column"><header className="mb-5 flex h-8 items-center gap-2">{icon}<h2 className="text-sm font-semibold">{title}</h2><span className="ml-auto text-xs tabular-nums text-muted-foreground">{count}</span></header><div className="software-column-scroll pr-1">{children}</div></section>;
}
function Empty({ icon, text, link }: { icon: ReactNode; text: string; link?: ReactNode }) {
  return <div className="flex min-h-56 flex-col items-center justify-center gap-3 text-center text-muted-foreground"><span className="[&_svg]:size-6">{icon}</span><p className="text-xs">{text}</p>{link}</div>;
}