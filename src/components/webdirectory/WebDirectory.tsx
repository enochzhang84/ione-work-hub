import { Link } from "@tanstack/react-router";
import { Plus, Search } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { LanguageSwitch } from "@/components/toolbox/language-switch";
import { AccountMenu } from "@/components/webdirectory/account-menu";
import { QuickApps } from "@/components/webdirectory/quick-apps";
import { SiteIcon } from "@/components/webdirectory/site-icon";
import { SiteTile } from "@/components/webdirectory/site-tile";
import { SystemDock } from "@/components/webdirectory/system-dock";
import { WebsiteDialog } from "@/components/webdirectory/website-dialog";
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
import { useT } from "@/i18n";
import { cn } from "@/lib/utils";
import { useAppLauncher } from '@/hooks/use-app-launcher';
import { sourceFor } from '@/hooks/use-dock';
import { isPlainLaunch } from '@/lib/desktop/app-launch-policy';

const VISIBLE_CATEGORIES = 9;

export function WebDirectory({ embedded = false }: { embedded?: boolean }) {
  const launcher=useAppLauncher();
  const t = useT();
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<"all" | "favorites" | { categoryId: string }>("all");
  const [showAllCategories, setShowAllCategories] = useState(false);
  const [editing, setEditing] = useState(false);
  const [showAllSites, setShowAllSites] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingSite, setEditingSite] = useState<UserResourceRow | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const dragKey = useRef<string | null>(null);

  const { data: categories = [] } = useResourceCategories();
  const { data: resources = [] } = useResources();
  const { data: mine = [] } = useUserResources();
  const { data: favorites = [] } = useResourceFavorites();
  const { data: history = [] } = useResourceHistory();
  const { sites } = useDirectorySites();
  const toggleFavorite = useToggleResourceFavorite();
  const track = useTrackResourceVisit();
  const saveSite = useSaveUserResource();
  const removeSite = useRemoveSite();
  const reorder = useReorderSites();
  const addQuickApp = useAddQuickApp();

  // ⌘K / Ctrl+K focuses the directory search on this page.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (embedded) return;
      if (event.key.toLowerCase() !== "k" || !(event.metaKey || event.ctrlKey)) return;
      event.preventDefault();
      event.stopPropagation();
      inputRef.current?.focus();
      inputRef.current?.select();
    };
    document.addEventListener("keydown", onKeyDown, true);
    return () => document.removeEventListener("keydown", onKeyDown, true);
  }, [embedded]);

  const categoryName = (id: string | null) => categories.find((c) => c.id === id)?.name;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = sites;
    if (typeof tab === "object") list = list.filter((s) => s.category_id === tab.categoryId);
    else if (tab === "favorites")
      list = list.filter((s) => s.source === "public" && favorites.includes(s.id));

    if (!q) return list;
    return list.filter((s) =>
      [s.name, s.url, s.description ?? "", categoryName(s.category_id) ?? "", s.tags.join(" ")]
        .join(" ")
        .toLowerCase()
        .includes(q),
    );
  }, [sites, tab, query, favorites, categories]);

  const onSearchKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== "Enter") return;
    const first = filtered[0];
    if (first) {
      if(launcher?.launchRoute(first.url,{name:first.name,icon:first.icon_url,source:sourceFor('site',first.key,first.url)}))return;
      window.open(first.url, "_blank", "noopener,noreferrer");
      if (first.source === "public") track.mutate(first.id, { onError: (error: Error) => toast.error(error.message) });
    }
  };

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

  // The launchpad stays calm by default: a focused first screen, expandable on demand.
  const collapsed = tab === "all" && !query.trim() && !showAllSites;
  const visibleSites = collapsed ? filtered.slice(0, 24) : filtered;

  const shownCategories = showAllCategories
    ? categories
    : categories.slice(0, VISIBLE_CATEGORIES);

  const tabClass = (active: boolean) =>
    cn(
      "shrink-0 rounded-full px-3.5 py-1.5 text-[13px] font-medium text-muted-foreground transition-colors hover:text-foreground",
      active && "bg-card text-foreground shadow-soft",
    );

  const recent = history
    .map((entry) => ({
      site: sites.find((s) => s.source === "public" && s.id === entry.resource_id),
      at: entry.visited_at,
    }))
    .filter((row): row is { site: DirectorySite; at: string } => !!row.site)
    .slice(0, 6);

  const favoriteSites = sites
    .filter((s) => s.source === "public" && favorites.includes(s.id))
    .slice(0, 8);

  const timeAgo = (iso: string) => {
    const minutes = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
    if (minutes < 1) return t("wd.justNow");
    if (minutes < 60) return t("wd.minsAgo", { n: minutes });
    if (minutes < 1440) return t("wd.hoursAgo", { n: Math.round(minutes / 60) });
    return t("wd.daysAgo", { n: Math.round(minutes / 1440) });
  };

  return (
    <div className={embedded ? "directory-window w-full bg-background p-4" : "min-h-screen w-full bg-background pb-24"}>
      <div className="mx-auto w-full max-w-[1600px] px-5 md:px-10 2xl:max-w-[1900px]">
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
          {!embedded && <QuickApps sites={sites} />}
          {!embedded && <LanguageSwitch />}
          {!embedded && <AccountMenu />}
        </header>

        <section className="mt-10 flex flex-col items-center text-center md:mt-16">
          <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">{t("res.title")}</h1>
          <p className="mt-2 text-sm text-muted-foreground">{t("wd.subtitle")}</p>

          <div className="mt-7 w-full max-w-[820px]">
            <div className="flex items-center gap-3 rounded-2xl border border-border bg-card px-5 py-3.5 shadow-soft transition-shadow focus-within:shadow-lift">
              <Search className="size-5 shrink-0 text-muted-foreground" strokeWidth={1.75} />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={onSearchKeyDown}
                placeholder={t("wd.search")}
                aria-label={t("wd.search")}
                className="w-full bg-transparent text-[15px] outline-none placeholder:text-muted-foreground"
              />
              <kbd className="hidden shrink-0 rounded-md border border-border px-1.5 py-0.5 text-[11px] text-muted-foreground sm:block">
                ⌘ K
              </kbd>
            </div>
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
                  onOpen={() => site.source === "public" && track.mutate(site.id, { onError: (error: Error) => toast.error(error.message) })}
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
                    }, { onError: (error: Error) => toast.error(error.message) })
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
              {tab === "all" && !query.trim() && filtered.length > 24 ? (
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

        <section className="mt-12 grid gap-5 lg:grid-cols-2">
          <Panel
            title={t("wd.recentlyVisited")}
            action={<Link to="/app/recent" className="text-[11px] text-primary">{t("wd.viewAll")}</Link>}
          >
            {recent.length ? (
              <ul className="space-y-1">
                {recent.map(({ site, at }) => (
                  <li key={site.key}>
                    <a
                      data-app-launch
                      href={site.url}
                      target="_blank"
                      rel="noreferrer noopener"
                      onClick={e=>{if(isPlainLaunch(e)&&launcher?.launchRoute(site.url,{name:site.name,icon:site.icon_url,source:sourceFor('site',site.key,site.url)})){e.preventDefault();return;}track.mutate(site.id);}}
                      className="flex items-center gap-3 rounded-xl px-2 py-2 transition-colors hover:bg-accent"
                    >
                      <SiteIcon
                        name={site.name}
                        url={site.url}
                        iconUrl={site.icon_url}
                        className="size-8 rounded-xl"
                      />
                      <span className="min-w-0 flex-1 truncate text-[13px] font-medium">
                        {site.name}
                      </span>
                      <span className="shrink-0 text-[11px] text-muted-foreground">
                        {timeAgo(at)}
                      </span>
                    </a>
                  </li>
                ))}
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
            {favoriteSites.length ? (
              <div className="flex flex-wrap gap-1">
                {favoriteSites.map((site) => (
                  <a
                    key={site.key}
                    data-app-launch
                    href={site.url}
                    target="_blank"
                    rel="noreferrer noopener"
                    onClick={e=>{if(isPlainLaunch(e)&&launcher?.launchRoute(site.url,{name:site.name,icon:site.icon_url,source:sourceFor('site',site.key,site.url)})){e.preventDefault();return;}track.mutate(site.id);}}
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
              </div>
            ) : (
              <p className="px-2 py-4 text-xs text-muted-foreground">{t("wd.noFavorites")}</p>
            )}
          </Panel>
        </section>
      </div>

      {!embedded && <SystemDock />}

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
          saveSite.mutate(
            editingSite ? { id: editingSite.id, values } : { values },
            {
              onSuccess: () => {
                toast.success(t("wd.saved"));
                setDialogOpen(false);
                setEditingSite(null);
              },
              onError: (error: Error) => toast.error(error.message),
            },
          );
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
