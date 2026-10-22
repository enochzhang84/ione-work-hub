import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import { EmptyState } from "@/components/toolbox/empty-state";
import { ToolIcon } from "@/components/toolbox/icon";
import { Button } from "@/components/ui/button";
import { useIsAdmin, useIsSuperAdmin, useProfile } from "@/hooks/use-auth";
import { useT, type TranslationKey } from "@/i18n";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({ meta: [{ title: "Administration — ioneApps Toolbox" }, { name: "description", content: "Authorized administration for the ioneApps Toolbox workspace." }, { property: "og:title", content: "Administration — ioneApps Toolbox" }, { property: "og:description", content: "Authorized workspace administration and management." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: AdminLayout,
});

const NAV = [
  { labelKey: "admin.dashboard", to: "/admin", icon: "LayoutDashboard" },
  { labelKey: "admin.users", to: "/admin/users", icon: "Users" },
  { labelKey: "admin.tools", to: "/admin/tools", icon: "Wrench" },
  { labelKey: "admin.myTools", to: "/admin/my-tools", icon: "Package" },
  { labelKey: "admin.categories", to: "/admin/categories", icon: "FolderTree" },
  { labelKey: "admin.resources", to: "/admin/resources", icon: "Globe" },
  { labelKey: "admin.templates", to: "/admin/templates", icon: "FileText" },
] as const;

const SECTIONS = [
  { labelKey: "admin.ai", section: "ai", icon: "Sparkles", superOnly: false },
  { labelKey: "admin.plans", section: "plans", icon: "Layers", superOnly: true },
  { labelKey: "admin.subscriptions", section: "subscriptions", icon: "CreditCard", superOnly: true },
  { labelKey: "admin.usage", section: "usage", icon: "Activity", superOnly: false },
  { labelKey: "admin.announcements", section: "announcements", icon: "Megaphone", superOnly: false },
  { labelKey: "admin.settings", section: "settings", icon: "Settings", superOnly: true },
  { labelKey: "admin.logs", section: "logs", icon: "ScrollText", superOnly: true },
] as const;

const itemClass =
  "flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground";

function AdminLayout() {
  const t = useT();
  const { data: isAdmin, isLoading } = useIsAdmin();
  const { data: isSuperAdmin } = useIsSuperAdmin();
  const { data: profile } = useProfile();

  if (isLoading) {
    return <div className="p-10 text-sm text-muted-foreground">{t("admin.checking")}</div>;
  }

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-lg px-6 py-24">
        <EmptyState
          icon="ShieldAlert"
          title={t("admin.denied.title")}
          description={t("admin.denied.desc")}
          action={
            <Button asChild variant="secondary">
              <Link to="/app">{t("admin.backToToolbox")}</Link>
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-background">
      <aside className="sticky top-0 hidden h-screen w-[264px] shrink-0 flex-col overflow-y-auto border-r border-border surface-panel px-3 py-5 md:flex">
        <div className="flex items-center gap-2 px-2">
          <div className="flex size-8 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <ToolIcon name="ShieldCheck" className="size-4" />
          </div>
          <div>
            <p className="text-sm font-semibold">{t("admin.console")}</p>
            <p className="text-[11px] text-muted-foreground">{t("brand.name")}</p>
          </div>
        </div>
        <nav className="mt-7 space-y-1">
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              activeOptions={{ exact: item.to === "/admin" }}
              className={itemClass}
              activeProps={{ className: cn(itemClass, "bg-accent text-foreground") }}
            >
              <ToolIcon name={item.icon} className="size-[18px]" />
              {t(item.labelKey as TranslationKey)}
            </Link>
          ))}
          <div className="my-4 h-px bg-border" />
          {SECTIONS.filter((item) => isSuperAdmin || !item.superOnly).map((item) => (
            <Link
              key={item.section}
              to="/admin/$section"
              params={{ section: item.section }}
              className={itemClass}
              activeProps={{ className: cn(itemClass, "bg-accent text-foreground") }}
            >
              <ToolIcon name={item.icon} className="size-[18px]" />
              {t(item.labelKey as TranslationKey)}
            </Link>
          ))}
        </nav>
        <div className="mt-auto pt-4">
          <div className="mb-2 rounded-xl border border-border px-3 py-2">
            <p className="truncate text-xs font-medium">{profile?.display_name ?? profile?.email}</p>
            <p className="text-[11px] text-muted-foreground">
              {t("admin.roleLabel")}: {t(`role.${profile?.role ?? "user"}` as TranslationKey)}
            </p>
          </div>
          <Link to="/app" className={itemClass}>
            <ToolIcon name="ArrowLeft" className="size-[18px]" />
            {t("admin.backToToolbox")}
          </Link>
        </div>
      </aside>
      <div className="min-w-0 flex-1">
        <div className="content-shell px-5 py-8 md:px-10 md:py-10">
          <Outlet />
        </div>
      </div>
    </div>
  );
}