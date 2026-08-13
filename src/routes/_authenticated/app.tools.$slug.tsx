import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Star } from "lucide-react";
import { useEffect } from "react";
import { ToolIcon } from "@/components/toolbox/icon";
import { EmptyState } from "@/components/toolbox/empty-state";
import { TOOL_COMPONENTS } from "@/components/tools/registry";
import { Button } from "@/components/ui/button";
import {
  useFavorites,
  useToggleFavorite,
  useTools,
  useTrackUsage,
} from "@/hooks/use-workspace";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/app/tools/$slug")({
  component: ToolPage,
});

function ToolPage() {
  const { slug } = Route.useParams();
  const navigate = useNavigate();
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
        title="Tool not found"
        description="This tool is unavailable or has been disabled."
        action={
          <Button variant="secondary" onClick={() => navigate({ to: "/app/tools" })}>
            Back to all tools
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
        <ArrowLeft className="size-4" /> Back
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
          {isFavorite ? "Favorited" : "Favorite"}
        </Button>
      </div>

      <div className="mt-8 rounded-3xl border border-border bg-card p-6 shadow-soft md:p-8">
        {Component ? (
          <Component />
        ) : (
          <p className="text-sm text-muted-foreground">
            This tool is registered but has no interface yet.
          </p>
        )}
      </div>
    </div>
  );
}