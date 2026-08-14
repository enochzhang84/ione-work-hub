import { ExternalLink, Star } from "lucide-react";
import { ToolIcon } from "./icon";
import type { Resource } from "@/hooks/use-resources";
import { useT } from "@/i18n";
import { cn } from "@/lib/utils";

function hostname(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export function ResourceCard({
  resource,
  categoryName,
  isFavorite,
  onToggleFavorite,
  onVisit,
}: {
  resource: Resource;
  categoryName?: string | undefined;
  isFavorite?: boolean;
  onToggleFavorite?: (id: string, isFavorite: boolean) => void;
  onVisit?: (id: string) => void;
}) {
  const t = useT();
  return (
    <div className="group relative rounded-2xl border border-border bg-card p-5 shadow-soft transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lift">
      <a
        href={resource.url}
        target="_blank"
        rel="noreferrer noopener"
        onClick={() => onVisit?.(resource.id)}
        className="block focus:outline-none"
        aria-label={`${resource.name} — ${t("res.open")}`}
      >
        <div className="flex items-start gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-accent text-accent-foreground">
            {resource.icon_url ? (
              <img
                src={resource.icon_url}
                alt=""
                loading="lazy"
                className="size-6 rounded-md object-contain"
              />
            ) : (
              <ToolIcon name="Globe" className="size-5" />
            )}
          </div>
          <div className="min-w-0 pr-8">
            <div className="flex items-center gap-2">
              <h3 className="truncate text-sm font-semibold">{resource.name}</h3>
              <ExternalLink className="size-3 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
            </div>
            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
              {resource.description ?? hostname(resource.url)}
            </p>
            <p className="mt-2 truncate text-[11px] text-muted-foreground/80">
              {categoryName ? `${categoryName} · ` : ""}
              {hostname(resource.url)}
            </p>
          </div>
        </div>
      </a>
      {onToggleFavorite ? (
        <button
          type="button"
          aria-label={isFavorite ? t("res.removeFavorite") : t("res.addFavorite")}
          onClick={() => onToggleFavorite(resource.id, !!isFavorite)}
          className="absolute right-3 top-3 rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-accent"
        >
          <Star className={cn("size-4", isFavorite && "fill-primary text-primary")} />
        </button>
      ) : null}
    </div>
  );
}
