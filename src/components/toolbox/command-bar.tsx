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
import { useFavorites, useRecents, useTools } from "@/hooks/use-workspace";
import { ToolIcon } from "./icon";

const PAGES: { label: string; to: string; icon: string }[] = [
  { label: "Home", to: "/app", icon: "Home" },
  { label: "All Tools", to: "/app/tools", icon: "LayoutGrid" },
  { label: "Favorites", to: "/app/favorites", icon: "Star" },
  { label: "My Data", to: "/app/data", icon: "Database" },
  { label: "Templates", to: "/app/templates", icon: "FileText" },
  { label: "AI Assistant", to: "/app/ai", icon: "Sparkles" },
  { label: "Recent", to: "/app/recent", icon: "History" },
  { label: "Settings", to: "/app/settings", icon: "Settings" },
];

export function CommandBar() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const { data: tools = [] } = useTools();
  const { data: favorites = [] } = useFavorites();
  const { data: recents = [] } = useRecents();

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
      <CommandInput placeholder="Search tools, pages, favorites, recents..." />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>
        {recents.length > 0 ? (
          <CommandGroup heading="Recent">
            {recents.slice(0, 4).map((r) => {
              const tool = bySlug(r.tool_slug);
              if (!tool) return null;
              return (
                <CommandItem
                  key={r.tool_slug}
                  value={`recent ${tool.name}`}
                  onSelect={() =>
                    go(() =>
                      navigate({ to: "/app/tools/$slug", params: { slug: tool.slug } }),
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
          <CommandGroup heading="Favorites">
            {favorites.map((slug) => {
              const tool = bySlug(slug);
              if (!tool) return null;
              return (
                <CommandItem
                  key={slug}
                  value={`favorite ${tool.name}`}
                  onSelect={() =>
                    go(() =>
                      navigate({ to: "/app/tools/$slug", params: { slug: tool.slug } }),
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
        <CommandGroup heading="Tools">
          {tools.map((tool) => (
            <CommandItem
              key={tool.id}
              value={`${tool.name} ${tool.description ?? ""}`}
              onSelect={() =>
                go(() => navigate({ to: "/app/tools/$slug", params: { slug: tool.slug } }))
              }
            >
              <ToolIcon name={tool.icon} className="size-4" />
              {tool.name}
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandGroup heading="Pages">
          {PAGES.map((page) => (
            <CommandItem
              key={page.to}
              value={`page ${page.label}`}
              onSelect={() => go(() => navigate({ to: page.to }))}
            >
              <ToolIcon name={page.icon} className="size-4" />
              {page.label}
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}