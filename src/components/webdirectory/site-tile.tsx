import { MoreHorizontal } from "lucide-react";
import { SiteIcon } from "./site-icon";
import type { DirectorySite } from "@/hooks/use-web-directory";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useT } from "@/i18n";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuTrigger } from "@/components/ui/context-menu";
import { useCommonSoftware, useSetCommonSoftware } from "@/hooks/use-software-workspace";
import { toast } from "sonner";

export function SiteTile({
  site,
  isFavorite,
  editing,
  onOpen,
  onEdit,
  onToggleFavorite,
  onAddQuickApp,
  onMove,
  onRemove,
  dragHandlers,
}: {
  site: DirectorySite;
  isFavorite: boolean;
  editing: boolean;
  onOpen: () => void;
  onEdit: () => void;
  onToggleFavorite: () => void;
  onAddQuickApp: () => void;
  onMove: () => void;
  onRemove: () => void;
  dragHandlers: React.HTMLAttributes<HTMLDivElement> & { draggable?: boolean };
}) {
  const t = useT();
  const common = useCommonSoftware();
  const setCommon = useSetCommonSoftware();
  const commonLabel = t(common.keys.includes(site.key) ? "work.removeCommon" : "work.addCommon");
  const toggleCommon = () => setCommon.mutate({ site, added: !common.keys.includes(site.key) }, { onSuccess: () => toast.success(t("wd.saved")), onError: (error: Error) => toast.error(error.message) });
  const copyLink = () => { void navigator.clipboard.writeText(site.url).then(() => toast.success(t("common.copied"))).catch((error: Error) => toast.error(error.message)); };
  return (
    <ContextMenu><ContextMenuTrigger asChild>
    <div
      {...dragHandlers}
      className={cn(
        "group relative flex w-[92px] flex-col items-center gap-2 rounded-2xl p-2 transition-transform duration-200 hover:-translate-y-0.5 sm:w-[100px]",
        editing && "cursor-grab active:cursor-grabbing",
      )}
    >
      <a
        href={site.url}
        target="_blank"
        rel="noreferrer noopener"
        onClick={onOpen}
        className="flex flex-col items-center gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-2xl"
        title={site.description ?? site.url}
      >
        <SiteIcon
          name={site.name}
          url={site.url}
          iconUrl={site.icon_url}
          className="size-14 transition-transform duration-200 group-hover:scale-[1.05] sm:size-[56px]"
        />
        <span className="line-clamp-2 w-full text-center text-[12px] font-medium leading-tight text-foreground/90">
          {site.name}
        </span>
      </a>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon"
            type="button"
            aria-label={t("wd.more")}
            className="absolute right-0 top-0 size-6 rounded-full bg-card p-1 text-muted-foreground shadow-soft transition-opacity md:opacity-0 focus:opacity-100 group-hover:opacity-100"
          >
            <MoreHorizontal className="size-3.5" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          <DropdownMenuItem asChild>
            <a href={site.url} target="_blank" rel="noreferrer noopener" onClick={onOpen}>
              {t("wd.open")}
            </a>
          </DropdownMenuItem>
          {site.source === "user" ? (
            <DropdownMenuItem onSelect={onEdit}>{t("wd.editSite")}</DropdownMenuItem>
          ) : null}
          {site.source === "public" ? (
            <DropdownMenuItem onSelect={onToggleFavorite}>
              {isFavorite ? t("wd.removeFav") : t("wd.addFav")}
            </DropdownMenuItem>
          ) : null}
          <DropdownMenuItem onSelect={toggleCommon} disabled={setCommon.isPending}>{commonLabel}</DropdownMenuItem>
          <DropdownMenuItem onSelect={copyLink}>{t("work.copyLink")}</DropdownMenuItem>
          <DropdownMenuItem onSelect={onAddQuickApp}>{t("wd.addQuick")}</DropdownMenuItem>
          <DropdownMenuItem onSelect={onMove}>{t("wd.move")}</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={onRemove} className="text-destructive focus:text-destructive">
            {t("wd.remove")}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
    </ContextMenuTrigger><ContextMenuContent>
      <ContextMenuItem asChild><a href={site.url} target="_blank" rel="noopener noreferrer" onClick={onOpen}>{t("wd.open")}</a></ContextMenuItem>
      <ContextMenuItem onSelect={toggleCommon} disabled={setCommon.isPending}>{commonLabel}</ContextMenuItem>
      {site.source === "public" ? <ContextMenuItem onSelect={onToggleFavorite}>{t(isFavorite ? "wd.removeFav" : "wd.addFav")}</ContextMenuItem> : null}
      <ContextMenuItem onSelect={copyLink}>{t("work.copyLink")}</ContextMenuItem>
    </ContextMenuContent></ContextMenu>
  );
}
