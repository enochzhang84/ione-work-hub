import { Link } from "@tanstack/react-router";
import { CircleUser, LayoutGrid, Settings } from "lucide-react";
import { ToolIcon } from "@/components/toolbox/icon";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useIsAdmin } from "@/hooks/use-auth";
import { useT } from "@/i18n";

const TOOL_LINKS = [
  { to: "/app", labelEn: "Home", icon: "Home" },
  { to: "/app/resources", labelEn: "Web Directory", icon: "Globe" },
  { to: "/app/tools", labelEn: "All Tools", icon: "LayoutGrid" },
  { to: "/app/favorites", labelEn: "Favorites", icon: "Star" },
  { to: "/app/data", labelEn: "My Data", icon: "Database" },
  { to: "/app/templates", labelEn: "Templates", icon: "FileText" },
  { to: "/app/ai", labelEn: "AI Assistant", icon: "Sparkles" },
  { to: "/app/recent", labelEn: "Recent", icon: "History" },
] as const;

const LABEL_KEYS = {
  "/app": "nav.home",
  "/app/resources": "nav.resources",
  "/app/tools": "nav.tools",
  "/app/favorites": "nav.favorites",
  "/app/data": "nav.data",
  "/app/templates": "nav.templates",
  "/app/ai": "nav.ai",
  "/app/recent": "nav.recent",
} as const;

/** Floating capsule: Tools · Settings · Account. Replaces the fixed sidebar. */
export function SystemDock() {
  const t = useT();
  const { data: isAdmin } = useIsAdmin();

  const item =
    "flex items-center gap-2 rounded-full px-3 py-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground";

  return (
    <div className="fixed bottom-4 left-4 z-40 flex max-w-[calc(100vw-2rem)] items-center gap-1 rounded-full border border-border bg-card/90 p-1 shadow-lift backdrop-blur md:bottom-6 md:left-6">
      <Popover>
        <PopoverTrigger asChild>
          <button type="button" className={item}>
            <LayoutGrid className="size-4" />
            {t("wd.tools")}
          </button>
        </PopoverTrigger>
        <PopoverContent align="start" side="top" className="w-56 rounded-2xl p-2">
          {TOOL_LINKS.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className="flex items-center gap-2 rounded-xl px-2.5 py-2 text-xs font-medium text-foreground transition-colors hover:bg-accent"
            >
              <ToolIcon name={link.icon} className="size-4" />
              {t(LABEL_KEYS[link.to])}
            </Link>
          ))}
          {isAdmin ? (
            <Link
              to="/admin"
              className="flex items-center gap-2 rounded-xl px-2.5 py-2 text-xs font-medium text-foreground transition-colors hover:bg-accent"
            >
              <ToolIcon name="ShieldCheck" className="size-4" />
              {t("nav.admin")}
            </Link>
          ) : null}
        </PopoverContent>
      </Popover>
      <Link to="/app/settings" className={item}>
        <Settings className="size-4" />
        {t("wd.settings")}
      </Link>
      <Link to="/app/account" className={item}>
        <CircleUser className="size-4" />
        {t("wd.account")}
      </Link>
    </div>
  );
}
