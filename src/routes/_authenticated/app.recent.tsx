import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { EmptyState } from "@/components/toolbox/empty-state";
import { PageHeader } from "@/components/toolbox/page-header";
import { ToolIcon } from "@/components/toolbox/icon";
import { Button } from "@/components/ui/button";
import { useT } from "@/i18n";
import { useRecents, useTools } from "@/hooks/use-workspace";

export const Route = createFileRoute("/_authenticated/app/recent")({
  head: () => ({
    meta: [
      { title: "Recent — ioneApps Toolbox" },
      { name: "description", content: "Pick up where you left off with recently used tools." },
      { property: "og:title", content: "Recent — ioneApps Toolbox" },
      { property: "og:description", content: "Pick up where you left off with recently used tools." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: RecentPage,
});

function RecentPage() {
  const t = useT();
  const { data: recents = [] } = useRecents();
  const { data: tools = [] } = useTools();
  const navigate = useNavigate();

  const formatWhen = (iso: string) => {
    const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
    if (mins < 1) return t("recent.justNow");
    if (mins < 60) return t("recent.minAgo", { n: mins });
    const hours = Math.round(mins / 60);
    if (hours < 24) return t("recent.hourAgo", { n: hours });
    return new Date(iso).toLocaleDateString();
  };

  const rows = recents
    .map((r) => ({ ...r, tool: tools.find((t) => t.slug === r.tool_slug) }))
    .filter((r) => r.tool);

  return (
    <div>
      <PageHeader title={t("recent.title")} description={t("recent.desc")} />
      <div className="mt-7">
        {rows.length ? (
          <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
            {rows.map((row) => (
              <Link
                key={row.tool_slug}
                to="/app/tools/$slug"
                params={{ slug: row.tool_slug }}
                className="flex items-center gap-4 border-b border-border px-5 py-4 last:border-0 transition-colors hover:bg-accent"
              >
                <ToolIcon name={row.tool?.icon} className="size-[18px] text-muted-foreground" />
                <span className="text-sm font-medium">{row.tool?.name}</span>
                <span className="ml-auto text-xs text-muted-foreground">
                  {formatWhen(row.used_at)}
                </span>
              </Link>
            ))}
          </div>
        ) : (
          <EmptyState
            icon="History"
            title={t("recent.empty.title")}
            description={t("recent.empty.desc")}
            action={
              <Button variant="secondary" onClick={() => navigate({ to: "/app/tools" })}>
                {t("favorites.browse")}
              </Button>
            }
          />
        )}
      </div>
    </div>
  );
}