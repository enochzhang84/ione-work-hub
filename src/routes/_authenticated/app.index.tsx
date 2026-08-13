import { createFileRoute, Link } from "@tanstack/react-router";
import { GlobalSearch } from "@/components/toolbox/global-search";
import { ToolCard } from "@/components/toolbox/tool-card";
import { EmptyState } from "@/components/toolbox/empty-state";
import { ToolIcon } from "@/components/toolbox/icon";
import { useProfile } from "@/hooks/use-auth";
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
  { label: "Projects", icon: "FolderKanban", kind: "projects" },
  { label: "Devices", icon: "Laptop", kind: "devices" },
  { label: "Servers", icon: "Server", kind: "servers" },
  { label: "Domains", icon: "Globe", kind: "domains" },
  { label: "Contacts", icon: "Users", kind: "contacts" },
] as const;

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}

function Section({
  title,
  children,
  to,
}: {
  title: string;
  children: React.ReactNode;
  to?: "/app/tools" | "/app/favorites" | "/app/recent" | "/app/data";
}) {
  return (
    <section className="mt-10">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          {title}
        </h2>
        {to ? (
          <Link to={to} className="text-xs font-medium text-primary hover:underline">
            View all
          </Link>
        ) : null}
      </div>
      {children}
    </section>
  );
}

function Dashboard() {
  const { data: profile } = useProfile();
  const { data: tools = [] } = useTools();
  const { data: favorites = [] } = useFavorites();
  const { data: recents = [] } = useRecents();
  const toggle = useToggleFavorite();

  const onToggle = (slug: string, isFavorite: boolean) =>
    toggle.mutate({ slug, isFavorite });

  const favoriteTools = tools.filter((t) => favorites.includes(t.slug));
  const recentTools = recents
    .map((r) => tools.find((t) => t.slug === r.tool_slug))
    .filter((t): t is (typeof tools)[number] => !!t)
    .slice(0, 4);

  return (
    <div>
      <p className="text-sm text-muted-foreground">{greeting()}</p>
      <h1 className="mt-1 text-3xl font-semibold tracking-tight">
        {profile?.display_name ?? "Welcome"}
      </h1>

      <div className="mt-7 max-w-3xl">
        <GlobalSearch />
      </div>

      <Section title="Recently used" to="/app/recent">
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
            title="Nothing used yet"
            description="Open a tool and it will show up here for quick access."
          />
        )}
      </Section>

      <Section title="Favorites" to="/app/favorites">
        {favoriteTools.length ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
            {favoriteTools.map((tool) => (
              <ToolCard key={tool.id} tool={tool} isFavorite onToggleFavorite={onToggle} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon="Star"
            title="No favorites yet"
            description="Star the tools you use most and they'll appear here."
          />
        )}
      </Section>

      <Section title="Popular tools" to="/app/tools">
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

      <Section title="My workspace" to="/app/data">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5">
          {WORKSPACE.map((item) => (
            <Link
              key={item.kind}
              to="/app/data"
              search={{ kind: item.kind }}
              className="rounded-2xl border border-border bg-card p-5 shadow-soft transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lift"
            >
              <ToolIcon name={item.icon} className="size-5 text-muted-foreground" />
              <p className="mt-3 text-sm font-semibold">{item.label}</p>
              <p className="mt-1 text-xs text-muted-foreground">Open workspace</p>
            </Link>
          ))}
        </div>
      </Section>
    </div>
  );
}