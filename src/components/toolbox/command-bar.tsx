import { useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { useFavorites, useRecents, useTools, useTrackUsage } from "@/hooks/use-workspace";
import { useResourceCategories, useResources, useTrackResourceVisit } from "@/hooks/use-resources";
import { toast } from "sonner";
import { useT, type TranslationKey } from "@/i18n";
import { ToolIcon } from "./icon";

const PAGES: { labelKey: TranslationKey; to: string; icon: string }[] = [
  { labelKey: "nav.home", to: "/app", icon: "Home" },
  { labelKey: "nav.resources", to: "/app/resources", icon: "Globe" },
  { labelKey: "nav.tools", to: "/app/tools", icon: "LayoutGrid" },
  { labelKey: "nav.favorites", to: "/app/favorites", icon: "Star" },
  { labelKey: "nav.data", to: "/app/data", icon: "Database" },
  { labelKey: "nav.templates", to: "/app/templates", icon: "FileText" },
  { labelKey: "nav.ai", to: "/app/ai", icon: "Sparkles" },
  { labelKey: "nav.recent", to: "/app/recent", icon: "History" },
  { labelKey: "nav.settings", to: "/app/settings", icon: "Settings" },
];

export function CommandBar() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const t = useT();
  const track = useTrackUsage();
  const trackSite = useTrackResourceVisit();
  const openTool = (slug: string) => {
    track.mutate(slug, { onError: (error: Error) => toast.error(error.message) });
    navigate({ to: "/app/tools/$slug", params: { slug } });
  };
  const { data: tools = [] } = useTools();
  const { data: favorites = [] } = useFavorites();
  const { data: recents = [] } = useRecents();
  const { data: resources = [] } = useResources();
  const { data: resourceCategories = [] } = useResourceCategories();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((v) => !v);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const bySlug = (slug: string) => tools.find((t) => t.slug === slug);
  const go = (fn: () => void) => {
    setOpen(false);
    fn();
  };

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <CommandInput placeholder={t("cmd.placeholder")} />
      <CommandList>
        <CommandEmpty>{t("cmd.empty")}</CommandEmpty>
        {recents.length > 0 ? (
          <CommandGroup heading={t("cmd.recent")}>
            {recents.slice(0, 4).map((r) => {
              const tool = bySlug(r.tool_slug);
              if (!tool) return null;
              return (
                <CommandItem
                  key={r.tool_slug}
                  value={`recent ${tool.name}`}
                  onSelect={() =>
                    go(() =>
                      openTool(tool.slug),
                    )
                  }
                >
                  <ToolIcon name={tool.icon} className="size-4" />
                  {tool.name}
                </CommandItem>
              );
            })}
          </CommandGroup>
        ) : null}
        {favorites.length > 0 ? (
          <CommandGroup heading={t("cmd.favorites")}>
            {favorites.map((slug) => {
              const tool = bySlug(slug);
              if (!tool) return null;
              return (
                <CommandItem
                  key={slug}
                  value={`favorite ${tool.name}`}
                  onSelect={() =>
                    go(() =>
                      openTool(tool.slug),
                    )
                  }
                >
                  <ToolIcon name={tool.icon} className="size-4" />
                  {tool.name}
                </CommandItem>
              );
            })}
          </CommandGroup>
        ) : null}
        <CommandGroup heading={t("cmd.tools")}>
          {tools.map((tool) => (
            <CommandItem
              key={tool.id}
              value={`${tool.name} ${tool.description ?? ""}`}
              onSelect={() =>
                go(() => openTool(tool.slug))
              }
            >
              <ToolIcon name={tool.icon} className="size-4" />
              {tool.name}
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandGroup heading={t("cmd.pages")}>
          {PAGES.map((page) => (
            <CommandItem
              key={page.to}
              value={`page ${t(page.labelKey)}`}
              onSelect={() => go(() => navigate({ to: page.to }))}
            >
              <ToolIcon name={page.icon} className="size-4" />
              {t(page.labelKey)}
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandGroup heading={t("cmd.websites")}>
          {resources.map((resource) => {
            const category = resourceCategories.find((c) => c.id === resource.category_id);
            return (
              <CommandItem
                key={resource.id}
                value={`web ${resource.name} ${category?.name ?? ""} ${resource.description ?? ""} ${resource.tags.join(" ")}`}
                onSelect={() =>
                  go(() => { window.open(resource.url, "_blank", "noopener,noreferrer"); trackSite.mutate(resource.id, { onError: (error: Error) => toast.error(error.message) }); })
                }
              >
                {resource.icon_url ? (
                  <img src={resource.icon_url} alt="" className="size-4 rounded" />
                ) : (
                  <ToolIcon name="Globe" className="size-4" />
                )}
                {resource.name}
                <span className="ml-auto text-xs text-muted-foreground">{category?.name}</span>
              </CommandItem>
            );
          })}
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}