import { Link, useNavigate } from "@tanstack/react-router";
import { ChevronsLeft, ChevronsRight, LogOut, Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import { ToolIcon } from "./icon";
import { useIsAdmin, useProfile } from "@/hooks/use-auth";
import { useCategories } from "@/hooks/use-workspace";
import { useT, type TranslationKey } from "@/i18n";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

const MAIN = [
  { labelKey: "nav.home", to: "/app", icon: "Home" },
  { labelKey: "nav.resources", to: "/app/resources", icon: "Globe" },
  { labelKey: "nav.tools", to: "/app/tools", icon: "LayoutGrid" },
  { labelKey: "nav.favorites", to: "/app/favorites", icon: "Star" },
  { labelKey: "nav.data", to: "/app/data", icon: "Database" },
  { labelKey: "nav.templates", to: "/app/templates", icon: "FileText" },
  { labelKey: "nav.ai", to: "/app/ai", icon: "Sparkles" },
  { labelKey: "nav.recent", to: "/app/recent", icon: "History" },
] as const;

function useTheme() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const saved = localStorage.getItem("toolbox-theme");
    const isDark = saved === "dark";
    setDark(isDark);
    document.documentElement.classList.toggle("dark", isDark);
  }, []);
  const toggle = () => {
    const next = !dark;
    setDark(next);
    localStorage.setItem("toolbox-theme", next ? "dark" : "light");
    document.documentElement.classList.toggle("dark", next);
  };
  return { dark, toggle };
}

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const { data: categories = [] } = useCategories();
  const { data: profile } = useProfile();
  const { data: isAdmin } = useIsAdmin();
  const { dark, toggle } = useTheme();
  const navigate = useNavigate();
  const t = useT();

  const itemClass = (active?: boolean) =>
    cn(
      "flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
      active && "bg-accent text-foreground",
      collapsed && "justify-center px-0",
    );

  const signOut = async () => {
    await supabase.auth.signOut();
    navigate({ to: "/login" });
  };

  return (
    <aside
      className={cn(
        "sticky top-0 hidden h-screen shrink-0 flex-col border-r border-border surface-panel px-3 py-5 transition-[width] duration-200 md:flex",
        collapsed ? "w-[76px]" : "w-[264px]",
      )}
    >
      <div className={cn("flex items-center gap-2 px-2", collapsed && "justify-center px-0")}>
        <div className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
          <ToolIcon name="Boxes" className="size-4" />
        </div>
        {!collapsed ? (
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{t("brand.name")}</p>
            <p className="truncate text-[11px] text-muted-foreground">
              {t("brand.oneWorkspace")}
            </p>
          </div>
        ) : null}
      </div>

      <nav className="mt-7 space-y-1 overflow-y-auto">
        {MAIN.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            activeOptions={{ exact: item.to === "/app" }}
            className={itemClass()}
            activeProps={{ className: "bg-accent text-foreground" }}
            title={t(item.labelKey as TranslationKey)}
          >
            <ToolIcon name={item.icon} className="size-[18px] shrink-0" />
            {!collapsed ? (
              <span className="truncate">{t(item.labelKey as TranslationKey)}</span>
            ) : null}
          </Link>
        ))}

        {!collapsed ? (
          <p className="px-3 pt-6 pb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            {t("nav.categories")}
          </p>
        ) : (
          <div className="my-4 h-px bg-border" />
        )}
        {categories.map((cat) => (
          <Link
            key={cat.id}
            to="/app/tools"
            search={{ category: cat.slug }}
            className={itemClass()}
            title={cat.name}
          >
            <ToolIcon name={cat.icon} className="size-[18px] shrink-0" />
            {!collapsed ? <span className="truncate">{cat.name}</span> : null}
          </Link>
        ))}
      </nav>

      <div className="mt-auto space-y-1 pt-4">
        {isAdmin ? (
          <Link to="/admin" className={itemClass()} title={t("nav.admin")}>
            <ToolIcon name="ShieldCheck" className="size-[18px] shrink-0" />
            {!collapsed ? <span>{t("nav.admin")}</span> : null}
          </Link>
        ) : null}
        <Link to="/app/settings" className={itemClass()} title={t("nav.settings")}>
          <ToolIcon name="Settings" className="size-[18px] shrink-0" />
          {!collapsed ? <span>{t("nav.settings")}</span> : null}
        </Link>
        <button type="button" onClick={toggle} className={cn(itemClass(), "w-full")}>
          {dark ? <Sun className="size-[18px] shrink-0" /> : <Moon className="size-[18px] shrink-0" />}
          {!collapsed ? (
            <span>{dark ? t("common.lightMode") : t("common.darkMode")}</span>
          ) : null}
        </button>
        <div
          className={cn(
            "mt-2 flex items-center gap-3 rounded-xl border border-border bg-card px-3 py-2.5",
            collapsed && "justify-center px-0",
          )}
        >
          <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-accent text-[11px] font-semibold uppercase">
            {(profile?.display_name ?? profile?.email ?? "?").slice(0, 1)}
          </div>
          {!collapsed ? (
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold">
                {profile?.display_name ?? t("common.account")}
              </p>
              <p className="truncate text-[11px] capitalize text-muted-foreground">
                {profile?.plan ?? "free"} {t("common.planSuffix")}
              </p>
            </div>
          ) : null}
          {!collapsed ? (
            <button
              type="button"
              onClick={signOut}
              aria-label={t("common.signOut")}
              className="rounded-lg p-1.5 text-muted-foreground hover:bg-accent"
            >
              <LogOut className="size-4" />
            </button>
          ) : null}
        </div>
        <button
          type="button"
          onClick={() => setCollapsed((v) => !v)}
          className={cn(itemClass(), "w-full")}
        >
          {collapsed ? (
            <ChevronsRight className="size-[18px]" />
          ) : (
            <>
              <ChevronsLeft className="size-[18px]" />
              <span>{t("common.collapse")}</span>
            </>
          )}
        </button>
      </div>
    </aside>
  );
}