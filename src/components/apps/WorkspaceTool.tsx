import { useAppLauncher } from "@/hooks/use-app-launcher";
import { useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Star } from "lucide-react";
import { ToolIcon } from "@/components/toolbox/icon";
import { EmptyState } from "@/components/toolbox/empty-state";
import { TOOL_COMPONENTS } from "@/components/tools/registry";
import { Button } from "@/components/ui/button";
import { useT } from "@/i18n";
import {
  useFavorites,
  useToggleFavorite,
  useTools,
} from "@/hooks/use-workspace";
import { cn } from "@/lib/utils";



export function WorkspaceTool({ slug }: { slug: string }) {
  const navigate = useNavigate();
  const t = useT();
  const launcher = useAppLauncher();
  const back = () => { if (!launcher?.launchRoute("/app/tools")) void navigate({ to: "/app/tools" }); };
  const { data: tools = [], isLoading } = useTools();
  const { data: favorites = [] } = useFavorites();
  const toggle = useToggleFavorite();

  const tool = tools.find((t) => t.slug === slug);
  const Component = TOOL_COMPONENTS[slug];
  const isFavorite = favorites.includes(slug);

  if (!tool && !isLoading) {
    return (
      <EmptyState
        icon="SearchX"
        title={t("tools.notFound.title")}
        description={t("tools.notFound.desc")}
        action={
          <Button variant="secondary" onClick={back}>
            {t("tools.backAll")}
          </Button>
        }
      />
    );
  }

  return (
    <div>
      <Button variant="ghost"
        type="button"
        onClick={back}
        className="mb-6 inline-flex items-center gap-2 text-xs font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> {t("common.back")}
      </Button>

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
