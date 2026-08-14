import { createFileRoute, Link } from "@tanstack/react-router";
import { GlobalSearch } from "@/components/toolbox/global-search";
import { ToolCard } from "@/components/toolbox/tool-card";
import { EmptyState } from "@/components/toolbox/empty-state";
import { ToolIcon } from "@/components/toolbox/icon";
import { useProfile } from "@/hooks/use-auth";
import { useT, type TranslationKey } from "@/i18n";
import { ResourceCard } from "@/components/toolbox/resource-card";
import {
  useResourceCategories,
  useResourceFavorites,
  useResourceHistory,
  useResources,
  useToggleResourceFavorite,
  useTrackResourceVisit,
} from "@/hooks/use-resources";
import {
  useFavorites,
  useRecents,
  useToggleFavorite,
  useTools,
} from "@/hooks/use-workspace";

export const Route = createFileRoute("/_authenticated/app/")({
  head: () => ({
    meta: [
      { title: "Home Dashboard — ioneApps Toolbox" },
      { name: "description", content: "Your tools, your data, one workspace. Jump back into recent tools and favorites." },
      { property: "og:title", content: "Home Dashboard — ioneApps Toolbox" },
      { property: "og:description", content: "Your tools, your data, one workspace. Jump back into recent tools and favorites." },
    ],
  }),
  component: Dashboard,
});

const WORKSPACE = [
  { labelKey: "data.kind.projects", icon: "FolderKanban", kind: "projects" },
  { labelKey: "data.kind.devices", icon: "Laptop", kind: "devices" },
  { labelKey: "data.kind.servers", icon: "Server", kind: "servers" },
  { labelKey: "data.kind.domains", icon: "Globe", kind: "domains" },
  { labelKey: "data.kind.contacts", icon: "Users", kind: "contacts" },
] as const;

function greetingKey(): TranslationKey {
  const h = new Date().getHours();
  if (h < 12) return "dashboard.morning";
  if (h < 18) return "dashboard.afternoon";
  return "dashboard.evening";
}

function Section({
  title,
  children,
  to,
}: {
  title: string;
  children: React.ReactNode;
  to?: "/app/tools" | "/app/favorites" | "/app/recent" | "/app/data" | "/app/resources";
}) {
  const t = useT();
  return (
    <section className="mt-10">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          {title}
        </h2>
        {to ? (
          <Link to={to} className="text-xs font-medium text-primary hover:underline">
            {t("dashboard.viewAll")}
          </Link>
        ) : null}
      </div>
      {children}
    </section>
  );
}

function Dashboard() {
  const t = useT();
  const { data: profile } = useProfile();
  const { data: tools = [] } = useTools();
  const { data: favorites = [] } = useFavorites();
  const { data: recents = [] } = useRecents();
  const toggle = useToggleFavorite();
  const { data: resources = [] } = useResources();
  const { data: resourceCategories = [] } = useResourceCategories();
  const { data: resourceFavorites = [] } = useResourceFavorites();
  const { data: resourceHistory = [] } = useResourceHistory();
  const toggleResource = useToggleResourceFavorite();
  const trackResource = useTrackResourceVisit();

  const historyOrder = new Map(resourceHistory.map((h, i) => [h.resource_id, i]));
  const quickWebsites = [
    ...resources.filter((r) => resourceFavorites.includes(r.id)),
    ...resources
      .filter((r) => !resourceFavorites.includes(r.id) && historyOrder.has(r.id))
      .sort((a, b) => (historyOrder.get(a.id) ?? 0) - (historyOrder.get(b.id) ?? 0)),
    ...resources.filter(
      (r) => r.is_featured && !resourceFavorites.includes(r.id) && !historyOrder.has(r.id),
    ),
  ].slice(0, 8);

  const onToggle = (slug: string, isFavorite: boolean) =>
    toggle.mutate({ slug, isFavorite });

  const favoriteTools = tools.filter((t) => favorites.includes(t.slug));
  const recentTools = recents
    .map((r) => tools.find((t) => t.slug === r.tool_slug))
    .filter((t): t is (typeof tools)[number] => !!t)
    .slice(0, 4);

  return (
    <div>
      <p className="text-sm text-muted-foreground">{t(greetingKey())}</p>
      <h1 className="mt-1 text-3xl font-semibold tracking-tight">
        {profile?.display_name ?? t("dashboard.welcome")}
      </h1>

      <div className="mt-7 max-w-3xl">
        <GlobalSearch />
      </div>

      {quickWebsites.length ? (
        <Section title={t("dashboard.quickWebsites")} to="/app/resources">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
            {quickWebsites.map((resource) => (
              <ResourceCard
                key={resource.id}
                resource={resource}
                categoryName={
                  resourceCategories.find((c) => c.id === resource.category_id)?.name
                }
                isFavorite={resourceFavorites.includes(resource.id)}
                onToggleFavorite={(id, isFavorite) => toggleResource.mutate({ id, isFavorite })}
                onVisit={(id) => trackResource.mutate(id)}
              />
            ))}
          </div>
        </Section>
      ) : null}

      <Section title={t("dashboard.recent")} to="/app/recent">
        {recentTools.length ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
            {recentTools.map((tool) => (
              <ToolCard
                key={tool.id}
                tool={tool}
                isFavorite={favorites.includes(tool.slug)}
                onToggleFavorite={onToggle}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            icon="History"
            title={t("dashboard.emptyRecent.title")}
            description={t("dashboard.emptyRecent.desc")}
          />
        )}
      </Section>

      <Section title={t("dashboard.favorites")} to="/app/favorites">
        {favoriteTools.length ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
            {favoriteTools.map((tool) => (
              <ToolCard key={tool.id} tool={tool} isFavorite onToggleFavorite={onToggle} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon="Star"
            title={t("dashboard.emptyFav.title")}
            description={t("dashboard.emptyFav.desc")}
          />
        )}
      </Section>

      <Section title={t("dashboard.popular")} to="/app/tools">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {tools.slice(0, 8).map((tool) => (
            <ToolCard
              key={tool.id}
              tool={tool}
              isFavorite={favorites.includes(tool.slug)}
              onToggleFavorite={onToggle}
            />
          ))}
        </div>
      </Section>

      <Section title={t("dashboard.workspace")} to="/app/data">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5">
          {WORKSPACE.map((item) => (
            <Link
              key={item.kind}
              to="/app/data"
              search={{ kind: item.kind }}
              className="rounded-2xl border border-border bg-card p-5 shadow-soft transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lift"
            >
              <ToolIcon name={item.icon} className="size-5 text-muted-foreground" />
              <p className="mt-3 text-sm font-semibold">{t(item.labelKey)}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                {t("dashboard.openWorkspace")}
              </p>
            </Link>
          ))}
        </div>
      </Section>
    </div>
  );
}