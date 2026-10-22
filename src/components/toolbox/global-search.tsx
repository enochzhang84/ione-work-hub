import { useNavigate } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { ToolIcon } from "./icon";
import { useTools, useTrackUsage } from "@/hooks/use-workspace";
import { toast } from "sonner";
import { useT } from "@/i18n";
import { useAppLauncher } from '@/hooks/use-app-launcher';
import { sourceFor } from '@/hooks/use-dock';

export function GlobalSearch() {
  const launcher = useAppLauncher();
  const inputRef = useRef<HTMLInputElement>(null);
  const track = useTrackUsage();
  const [query, setQuery] = useState("");
  const { data: tools = [] } = useTools();
  const navigate = useNavigate();
  const t = useT();
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== "k" || !(event.metaKey || event.ctrlKey)) return;
      event.preventDefault();
      inputRef.current?.focus();
      inputRef.current?.select();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return tools
      .filter(
        (t) =>
          t.name.toLowerCase().includes(q) ||
          (t.description ?? "").toLowerCase().includes(q),
      )
      .slice(0, 6);
  }, [query, tools]);

  return (
    <div className="relative">
      <div className="flex items-center gap-3 rounded-2xl border border-border bg-card px-5 py-4 shadow-soft transition-shadow focus-within:shadow-lift">
        <Search className="size-5 shrink-0 text-muted-foreground" strokeWidth={1.75} />
        <input
          ref={inputRef}
          aria-label={t("search.placeholder")}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("search.placeholder")}
          className="w-full bg-transparent text-base outline-none placeholder:text-muted-foreground"
        />
        <kbd className="hidden shrink-0 rounded-md border border-border px-2 py-1 text-[11px] text-muted-foreground sm:block">
          ⌘K
        </kbd>
      </div>
      {results.length > 0 ? (
        <div className="absolute z-20 mt-2 w-full overflow-hidden rounded-2xl border border-border bg-popover p-2 shadow-lift">
          {results.map((tool) => (
            <Button variant="ghost"
              key={tool.id}
              type="button"
              onClick={() => {
                setQuery("");
                if (launcher?.launchRoute(tool.route ?? `/app/tools/${tool.slug}`, { name:tool.name,icon:tool.icon,source:sourceFor('tool',tool.slug,tool.route??`/app/tools/${tool.slug}`) })) return;
                track.mutate(tool.slug, { onError: (error: Error) => toast.error(error.message) });
                navigate({ to: "/app/tools/$slug", params: { slug: tool.slug } });
              }}
              className="flex h-auto w-full justify-start gap-3 rounded-xl px-3 py-2.5 text-left"
            >
              <ToolIcon name={tool.icon} className="size-4 text-muted-foreground" />
              <span className="text-sm font-medium">{tool.name}</span>
              <span className="ml-auto truncate text-xs text-muted-foreground">
                {tool.description}
              </span>
            </Button>
          ))}
        </div>
      ) : null}
    </div>
  );
}