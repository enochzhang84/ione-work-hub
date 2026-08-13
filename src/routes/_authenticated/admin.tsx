import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import { EmptyState } from "@/components/toolbox/empty-state";
import { ToolIcon } from "@/components/toolbox/icon";
import { Button } from "@/components/ui/button";
import { ROLE_LABELS, useIsAdmin, useIsSuperAdmin, useProfile } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/admin")({
  component: AdminLayout,
});

const NAV = [
  { label: "Dashboard", to: "/admin", icon: "LayoutDashboard" },
  { label: "Users", to: "/admin/users", icon: "Users" },
  { label: "Tools", to: "/admin/tools", icon: "Wrench" },
  { label: "Categories", to: "/admin/categories", icon: "FolderTree" },
  { label: "Templates", to: "/admin/templates", icon: "FileText" },
] as const;

const SECTIONS = [
  { label: "AI", section: "ai", icon: "Sparkles", superOnly: false },
  { label: "Plans", section: "plans", icon: "Layers", superOnly: true },
  { label: "Subscriptions", section: "subscriptions", icon: "CreditCard", superOnly: true },
  { label: "Usage", section: "usage", icon: "Activity", superOnly: false },
  { label: "Announcements", section: "announcements", icon: "Megaphone", superOnly: false },
  { label: "System Settings", section: "settings", icon: "Settings", superOnly: true },
  { label: "Logs", section: "logs", icon: "ScrollText", superOnly: true },
] as const;

const itemClass =
  "flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground";

function AdminLayout() {
  const { data: isAdmin, isLoading } = useIsAdmin();
  const { data: isSuperAdmin } = useIsSuperAdmin();
  const { data: profile } = useProfile();

  if (isLoading) {
    return <div className="p-10 text-sm text-muted-foreground">Checking permissions...</div>;
  }

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-lg px-6 py-24">
        <EmptyState
          icon="ShieldAlert"
          title="Admin access required"
          description="Your account doesn't have permission to open the admin console."
          action={
            <Button asChild variant="secondary">
              <Link to="/app">Back to Toolbox</Link>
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
            <p className="text-sm font-semibold">Admin Console</p>
            <p className="text-[11px] text-muted-foreground">ioneApps Toolbox</p>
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
              {item.label}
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
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="mt-auto pt-4">
          <div className="mb-2 rounded-xl border border-border px-3 py-2">
            <p className="truncate text-xs font-medium">{profile?.display_name ?? profile?.email}</p>
            <p className="text-[11px] text-muted-foreground">
              Role: {ROLE_LABELS[profile?.role ?? "user"] ?? "User"}
            </p>
          </div>
          <Link to="/app" className={itemClass}>
            <ToolIcon name="ArrowLeft" className="size-[18px]" />
            Back to Toolbox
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