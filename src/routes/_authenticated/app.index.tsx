import { createFileRoute, Link } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { GlobalSearch } from "@/components/toolbox/global-search";
import { ToolIcon } from "@/components/toolbox/icon";
import { LanguageSwitch } from "@/components/toolbox/language-switch";
import { AccountMenu } from "@/components/webdirectory/account-menu";
import { QuickApps } from "@/components/webdirectory/quick-apps";
import { SiteIcon } from "@/components/webdirectory/site-icon";
import { SiteTile } from "@/components/webdirectory/site-tile";
import { SystemDock } from "@/components/webdirectory/system-dock";
import { WebsiteDialog } from "@/components/webdirectory/website-dialog";
import { useProfile } from "@/hooks/use-auth";
import {
  useResourceCategories,
  useResourceFavorites,
  useResourceHistory,
  useResources,
  useToggleResourceFavorite,
  useTrackResourceVisit,
} from "@/hooks/use-resources";
import {
  useAddQuickApp,
  useDirectorySites,
  useRemoveSite,
  useReorderSites,
  useSaveUserResource,
  useUserResources,
  type DirectorySite,
  type UserResourceRow,
} from "@/hooks/use-web-directory";
import { useFavorites, useRecents, useTools } from "@/hooks/use-workspace";
import { useT, type TranslationKey } from "@/i18n";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/app/")({
  head: () => ({
    meta: [
      { title: "Launchpad — ioneApps Toolbox" },
      {
        name: "description",
        content:
          "Your personal launchpad: search, open favorite websites and jump back into recent tools — one workspace.",
      },
      { property: "og:title", content: "Launchpad — ioneApps Toolbox" },
      {
        property: "og:description",
        content: "Search, open favorite websites and jump back into recent tools — one workspace.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Launchpad,
});

const VISIBLE_CATEGORIES = 9;
const VISIBLE_SITES = 24;

function greetingKey(): TranslationKey {
  const h = new Date().getHours();
  if (h < 12) return "dashboard.morning";
  if (h < 18) return "dashboard.afternoon";
  return "dashboard.evening";
}

function Launchpad() {
  const t = useT();
  const { data: profile } = useProfile();
  const [tab, setTab] = useState<"all" | "favorites" | { categoryId: string }>("all");
  const [showAllCategories, setShowAllCategories] = useState(false);
  const [showAllSites, setShowAllSites] = useState(false);
  const [editing, setEditing] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingSite, setEditingSite] = useState<UserResourceRow | null>(null);
  const dragKey = useRef<string | null>(null);

  const { data: categories = [] } = useResourceCategories();
  const { data: mine = [] } = useUserResources();
  const { data: favorites = [] } = useResourceFavorites();
  const { data: history = [] } = useResourceHistory();
  const { sites } = useDirectorySites();
  useResources();
  const toggleFavorite = useToggleResourceFavorite();
  const track = useTrackResourceVisit();
  const saveSite = useSaveUserResource();
  const removeSite = useRemoveSite();
  const reorder = useReorderSites();
  const addQuickApp = useAddQuickApp();

  const { data: tools = [] } = useTools();
  const { data: toolFavorites = [] } = useFavorites();
  const { data: recents = [] } = useRecents();

  const filtered = useMemo(() => {
    if (typeof tab === "object") return sites.filter((s) => s.category_id === tab.categoryId);
    if (tab === "favorites")
      return sites.filter((s) => s.source === "public" && favorites.includes(s.id));
    return sites;
  }, [sites, tab, favorites]);

  const collapsed = tab === "all" && !showAllSites;
  const visibleSites = collapsed ? filtered.slice(0, VISIBLE_SITES) : filtered;
  const shownCategories = showAllCategories ? categories : categories.slice(0, VISIBLE_CATEGORIES);

  const onDropTile = (target: DirectorySite) => {
    const fromKey = dragKey.current;
    dragKey.current = null;
    if (!fromKey || fromKey === target.key) return;
    const next = [...sites];
    const from = next.findIndex((s) => s.key === fromKey);
    const to = next.findIndex((s) => s.key === target.key);
    if (from < 0 || to < 0) return;
    const [moved] = next.splice(from, 1);
    if (!moved) return;
    next.splice(to, 0, moved);
    reorder.mutate(next, { onSuccess: () => toast.success(t("wd.orderSaved")) });
  };

  const tabClass = (active: boolean) =>
    cn(
      "shrink-0 rounded-full px-3.5 py-1.5 text-[13px] font-medium text-muted-foreground transition-colors hover:text-foreground",
      active && "bg-card text-foreground shadow-soft",
    );

  const timeAgo = (iso: string) => {
    const minutes = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
    if (minutes < 1) return t("wd.justNow");
    if (minutes < 60) return t("wd.minsAgo", { n: minutes });
    if (minutes < 1440) return t("wd.hoursAgo", { n: Math.round(minutes / 60) });
    return t("wd.daysAgo", { n: Math.round(minutes / 1440) });
  };

  const recentSites = history
    .map((entry) => ({
      site: sites.find((s) => s.source === "public" && s.id === entry.resource_id),
      at: entry.visited_at,
    }))
    .filter((row): row is { site: DirectorySite; at: string } => !!row.site);

  const recentTools = recents
    .map((r) => ({ tool: tools.find((tl) => tl.slug === r.tool_slug), at: r.used_at }))
    .filter((row): row is { tool: (typeof tools)[number]; at: string } => !!row.tool);

  const recentRows = [
    ...recentSites.map((r) => ({ kind: "site" as const, at: r.at, site: r.site })),
    ...recentTools.map((r) => ({ kind: "tool" as const, at: r.at, tool: r.tool })),
  ]
    .sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime())
    .slice(0, 8);

  const favoriteSites = sites.filter((s) => s.source === "public" && favorites.includes(s.id));
  const favoriteTools = tools.filter((tl) => toolFavorites.includes(tl.slug));

  return (
    <div className="min-h-screen w-full bg-background pb-24">
      <div className="mx-auto w-full max-w-[1600px] px-5 md:px-10 2xl:max-w-[1700px]">
        <header className="flex items-center justify-end gap-2 pt-5">
          <button
            type="button"
            onClick={() => {
              setEditingSite(null);
              setDialogOpen(true);
            }}
            className="flex items-center gap-1.5 rounded-full border border-border bg-card px-3.5 py-2 text-xs font-medium shadow-soft transition-shadow hover:shadow-lift"
          >
            <Plus className="size-3.5" />
            {t("wd.addWebsite")}
          </button>
          <QuickApps sites={sites} />
          <LanguageSwitch />
          <AccountMenu />
        </header>

        <section className="mt-10 flex flex-col items-center text-center md:mt-14">
          <h1 className="text-xl font-semibold tracking-tight md:text-2xl">
            {t(greetingKey())}
            {profile?.display_name ? `, ${profile.display_name}` : ""}
          </h1>
          <div className="mt-6 w-full max-w-[860px] text-left">
            <GlobalSearch />
          </div>
        </section>

        <div className="mt-8 flex items-center gap-2 rounded-2xl border border-border bg-muted/40 p-1.5">
          <div className="flex flex-1 items-center gap-1 overflow-x-auto">
            <button type="button" className={tabClass(tab === "all")} onClick={() => setTab("all")}>
              {t("res.all")}
            </button>
            <button
              type="button"
              className={tabClass(tab === "favorites")}
              onClick={() => setTab("favorites")}
            >
              {t("wd.favorites")}
            </button>
            {shownCategories.map((category) => (
              <button
                key={category.id}
                type="button"
                className={tabClass(typeof tab === "object" && tab.categoryId === category.id)}
                onClick={() => setTab({ categoryId: category.id })}
              >
                {category.name}
              </button>
            ))}
            {categories.length > VISIBLE_CATEGORIES ? (
              <button
                type="button"
                className={tabClass(false)}
                onClick={() => setShowAllCategories((v) => !v)}
              >
                {showAllCategories ? t("res.all") : t("wd.more")}
              </button>
            ) : null}
          </div>
          <button
            type="button"
            onClick={() => setEditing((v) => !v)}
            className="shrink-0 rounded-full px-3 py-1.5 text-[13px] font-medium text-primary"
          >
            {editing ? t("wd.done") : t("wd.customize")}
          </button>
        </div>

        <section className="mt-8">
          {filtered.length ? (
            <div className="flex flex-wrap justify-start gap-2">
              {visibleSites.map((site) => (
                <SiteTile
                  key={site.key}
                  site={site}
                  isFavorite={site.source === "public" && favorites.includes(site.id)}
                  editing={editing}
                  onOpen={() => site.source === "public" && track.mutate(site.id)}
                  onEdit={() => {
                    const row = mine.find((r) => r.id === site.id);
                    if (!row) return;
                    setEditingSite(row);
                    setDialogOpen(true);
                  }}
                  onToggleFavorite={() =>
                    toggleFavorite.mutate({
                      id: site.id,
                      isFavorite: favorites.includes(site.id),
                    })
                  }
                  onAddQuickApp={() =>
                    addQuickApp.mutate(
                      {
                        item_type: "website",
                        item_id: site.id,
                        name: site.name,
                        name_zh: site.name,
                        icon: site.icon_url,
                        url: site.url,
                      },
                      { onSuccess: () => toast.success(t("wd.saved")) },
                    )
                  }
                  onMove={() => {
                    setEditing(true);
                    toast.info(t("wd.moveHint"));
                  }}
                  onRemove={() =>
                    removeSite.mutate(site, {
                      onSuccess: () =>
                        toast.success(
                          site.source === "user" ? t("wd.deleted") : t("wd.hiddenPublic"),
                        ),
                      onError: (error: Error) => toast.error(error.message),
                    })
                  }
                  dragHandlers={{
                    draggable: editing,
                    onDragStart: () => (dragKey.current = site.key),
                    onDragOver: (e) => editing && e.preventDefault(),
                    onDrop: () => onDropTile(site),
                  }}
                />
              ))}
              <button
                type="button"
                onClick={() => {
                  setEditingSite(null);
                  setDialogOpen(true);
                }}
                className="flex w-[92px] flex-col items-center gap-2 rounded-2xl p-2 text-muted-foreground transition-colors hover:text-foreground sm:w-[100px]"
              >
                <span className="flex size-14 items-center justify-center rounded-2xl border border-dashed border-border bg-muted/40">
                  <Plus className="size-5" />
                </span>
                <span className="text-[12px] font-medium leading-tight">{t("wd.addWebsite")}</span>
              </button>
              {tab === "all" && filtered.length > VISIBLE_SITES ? (
                <button
                  type="button"
                  onClick={() => setShowAllSites((v) => !v)}
                  className="my-auto ml-2 rounded-full border border-border bg-card px-3.5 py-2 text-xs font-medium text-muted-foreground shadow-soft transition-colors hover:text-foreground"
                >
                  {showAllSites ? t("res.all") : `${t("wd.more")} · ${filtered.length}`}
                </button>
              ) : null}
            </div>
          ) : (
            <p className="py-10 text-center text-sm text-muted-foreground">{t("wd.noSites")}</p>
          )}
        </section>

        <section className="mt-12 grid items-start gap-5 lg:grid-cols-2">
          <Panel
            title={t("wd.recentlyVisited")}
            action={
              <Link to="/app/recent" className="text-[11px] text-primary">
                {t("wd.viewAll")}
              </Link>
            }
          >
            {recentRows.length ? (
              <ul className="space-y-1">
                {recentRows.map((row) =>
                  row.kind === "site" ? (
                    <li key={`s-${row.site.key}`}>
                      <a
                        href={row.site.url}
                        target="_blank"
                        rel="noreferrer noopener"
                        onClick={() => track.mutate(row.site.id)}
                        className="flex items-center gap-3 rounded-xl px-2 py-2 transition-colors hover:bg-accent"
                      >
                        <SiteIcon
                          name={row.site.name}
                          url={row.site.url}
                          iconUrl={row.site.icon_url}
                          className="size-8 shrink-0 rounded-xl"
                        />
                        <span className="min-w-0 flex-1 truncate text-[13px] font-medium">
                          {row.site.name}
                        </span>
                        <span className="shrink-0 text-[11px] text-muted-foreground">
                          {timeAgo(row.at)}
                        </span>
                      </a>
                    </li>
                  ) : (
                    <li key={`t-${row.tool.slug}`}>
                      <Link
                        to="/app/tools/$slug"
                        params={{ slug: row.tool.slug }}
                        className="flex items-center gap-3 rounded-xl px-2 py-2 transition-colors hover:bg-accent"
                      >
                        <span className="flex size-8 shrink-0 items-center justify-center rounded-xl border border-border bg-card">
                          <ToolIcon name={row.tool.icon} className="size-4 text-muted-foreground" />
                        </span>
                        <span className="min-w-0 flex-1 truncate text-[13px] font-medium">
                          {row.tool.name}
                        </span>
                        <span className="shrink-0 text-[11px] text-muted-foreground">
                          {timeAgo(row.at)}
                        </span>
                      </Link>
                    </li>
                  ),
                )}
              </ul>
            ) : (
              <p className="px-2 py-4 text-xs text-muted-foreground">{t("wd.noRecent")}</p>
            )}
          </Panel>

          <Panel
            title={t("wd.favorites")}
            action={
              <button
                type="button"
                onClick={() => setTab("favorites")}
                className="text-[11px] text-primary"
              >
                {t("wd.viewAll")}
              </button>
            }
          >
            {favoriteSites.length || favoriteTools.length ? (
              <div className="flex flex-wrap gap-1">
                {favoriteSites.slice(0, 8).map((site) => (
                  <a
                    key={site.key}
                    href={site.url}
                    target="_blank"
                    rel="noreferrer noopener"
                    onClick={() => track.mutate(site.id)}
                    className="flex w-[84px] flex-col items-center gap-1.5 rounded-xl p-2 transition-colors hover:bg-accent"
                  >
                    <SiteIcon
                      name={site.name}
                      url={site.url}
                      iconUrl={site.icon_url}
                      className="size-9 rounded-xl"
                    />
                    <span className="line-clamp-1 w-full text-center text-[11px]">{site.name}</span>
                  </a>
                ))}
                {favoriteTools.slice(0, 8).map((tool) => (
                  <Link
                    key={tool.slug}
                    to="/app/tools/$slug"
                    params={{ slug: tool.slug }}
                    className="flex w-[84px] flex-col items-center gap-1.5 rounded-xl p-2 transition-colors hover:bg-accent"
                  >
                    <span className="flex size-9 items-center justify-center rounded-xl border border-border bg-card">
                      <ToolIcon name={tool.icon} className="size-4 text-muted-foreground" />
                    </span>
                    <span className="line-clamp-1 w-full text-center text-[11px]">{tool.name}</span>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="px-2 py-4">
                <p className="text-xs font-medium">{t("dashboard.emptyFav.title")}</p>
                <p className="mt-1 text-xs text-muted-foreground">{t("dashboard.emptyFav.desc")}</p>
              </div>
            )}
          </Panel>
        </section>
      </div>

      <SystemDock />

      <WebsiteDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        categories={categories}
        initial={editingSite}
        onSubmit={(values) => {
          if (!values.name || !values.url || values.url === "https://") {
            toast.error(t("wd.reqName"));
            return;
          }
          saveSite.mutate(editingSite ? { id: editingSite.id, values } : { values }, {
            onSuccess: () => {
              toast.success(t("wd.saved"));
              setDialogOpen(false);
              setEditingSite(null);
            },
            onError: (error: Error) => toast.error(error.message),
          });
        }}
      />
    </div>
  );
}

function Panel({
  title,
  action,
  children,
}: {
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-4 shadow-soft">
      <div className="flex items-center justify-between px-2 pb-2">
        <h2 className="text-[13px] font-semibold">{title}</h2>
        {action}
      </div>
      {children}
    </div>
  );
}
