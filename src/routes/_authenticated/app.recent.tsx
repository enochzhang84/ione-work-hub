import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { EmptyState } from "@/components/toolbox/empty-state";
import { PageHeader } from "@/components/toolbox/page-header";
import { ToolIcon } from "@/components/toolbox/icon";
import { Button } from "@/components/ui/button";
import { useRecents, useTools } from "@/hooks/use-workspace";

export const Route = createFileRoute("/_authenticated/app/recent")({
  head: () => ({
    meta: [
      { title: "Recent — ioneApps Toolbox" },
      { name: "description", content: "Pick up where you left off with recently used tools." },
      { property: "og:title", content: "Recent — ioneApps Toolbox" },
      { property: "og:description", content: "Pick up where you left off with recently used tools." },
    ],
  }),
  component: RecentPage,
});

function formatWhen(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.round(diff / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours} h ago`;
  return new Date(iso).toLocaleDateString();
}

function RecentPage() {
  const { data: recents = [] } = useRecents();
  const { data: tools = [] } = useTools();
  const navigate = useNavigate();

  const rows = recents
    .map((r) => ({ ...r, tool: tools.find((t) => t.slug === r.tool_slug) }))
    .filter((r) => r.tool);

  return (
    <div>
      <PageHeader title="Recent" description="Everything you opened, newest first." />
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
            title="No history yet"
            description="Tools you open will be listed here so you can pick up where you left off."
            action={
              <Button variant="secondary" onClick={() => navigate({ to: "/app/tools" })}>
                Browse tools
              </Button>
            }
          />
        )}
      </div>
    </div>
  );
}