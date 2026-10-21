import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Star } from "lucide-react";
import { useEffect } from "react";
import { ToolIcon } from "@/components/toolbox/icon";
import { EmptyState } from "@/components/toolbox/empty-state";
import { TOOL_COMPONENTS } from "@/components/tools/registry";
import { Button } from "@/components/ui/button";
import { useT } from "@/i18n";
import {
  useFavorites,
  useToggleFavorite,
  useTools,
  useTrackUsage,
} from "@/hooks/use-workspace";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/app/tools/$slug")({
  head: ({ params }) => ({ meta: [
    { title: `${params.slug.replaceAll('-', ' ')} — ioneApps Toolbox` },
    { name: "description", content: `Use the ${params.slug.replaceAll('-', ' ')} tool in your ioneApps Toolbox workspace.` },
    { property: "og:title", content: `${params.slug.replaceAll('-', ' ')} — ioneApps Toolbox` },
    { property: "og:description", content: `Use the ${params.slug.replaceAll('-', ' ')} tool in your ioneApps Toolbox workspace.` },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: ToolPage,
});

function ToolPage() {
  const { slug } = Route.useParams();
  const navigate = useNavigate();
  const t = useT();
  const { data: tools = [], isLoading } = useTools();
  const { data: favorites = [] } = useFavorites();
  const toggle = useToggleFavorite();
  const track = useTrackUsage();

  const tool = tools.find((t) => t.slug === slug);
  const Component = TOOL_COMPONENTS[slug];
  const isFavorite = favorites.includes(slug);

  useEffect(() => {
    if (tool) track.mutate(slug);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug, tool?.id]);

  if (!tool && !isLoading) {
    return (
      <EmptyState
        icon="SearchX"
        title={t("tools.notFound.title")}
        description={t("tools.notFound.desc")}
        action={
          <Button variant="secondary" onClick={() => navigate({ to: "/app/tools" })}>
            {t("tools.backAll")}
          </Button>
        }
      />
    );
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => navigate({ to: "/app/tools" })}
        className="mb-6 inline-flex items-center gap-2 text-xs font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> {t("common.back")}
      </button>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="flex size-12 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
            <ToolIcon name={tool?.icon} className="size-6" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">{tool?.name}</h1>
            <p className="mt-1 text-sm text-muted-foreground">{tool?.description}</p>
          </div>
        </div>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => toggle.mutate({ slug, isFavorite })}
        >
          <Star className={cn("size-4", isFavorite && "fill-primary text-primary")} />
          {isFavorite ? t("tools.favorited") : t("tools.favorite")}
        </Button>
      </div>

      <div className="mt-8 rounded-3xl border border-border bg-card p-6 shadow-soft md:p-8">
        {Component ? (
          <Component />
        ) : (
          <p className="text-sm text-muted-foreground">
            {t("tools.noUi")}
          </p>
        )}
      </div>
    </div>
  );
}