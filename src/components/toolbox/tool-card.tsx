import { Link } from "@tanstack/react-router";
import { Star } from "lucide-react";
import { ToolIcon } from "./icon";
import type { ToolRow } from "@/hooks/use-workspace";
import { useT } from "@/i18n";
import { cn } from "@/lib/utils";

export function ToolCard({
  tool,
  isFavorite,
  onToggleFavorite,
}: {
  tool: ToolRow;
  isFavorite?: boolean;
  onToggleFavorite?: (slug: string, isFavorite: boolean) => void;
}) {
  const t = useT();
  return (
    <div className="group relative rounded-2xl border border-border bg-card p-5 shadow-soft transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lift">
      <Link
        to="/app/tools/$slug"
        params={{ slug: tool.slug }}
        className="block focus:outline-none"
      >
        <div className="flex items-start gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground">
            <ToolIcon name={tool.icon} className="size-5" />
          </div>
          <div className="min-w-0 pr-8">
            <div className="flex items-center gap-2">
              <h3 className="truncate text-sm font-semibold">{tool.name}</h3>
              {tool.is_pro ? (
                <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-primary">
                  {t("common.pro")}
                </span>
              ) : null}
            </div>
            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
              {tool.description}
            </p>
          </div>
        </div>
      </Link>
      {onToggleFavorite ? (
        <button
          type="button"
          aria-label={isFavorite ? t("tools.removeFavorite") : t("tools.addFavorite")}
          onClick={() => onToggleFavorite(tool.slug, !!isFavorite)}
          className="absolute right-3 top-3 rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-accent"
        >
          <Star className={cn("size-4", isFavorite && "fill-primary text-primary")} />
        </button>
      ) : null}
    </div>
  );
}