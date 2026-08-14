import { createFileRoute, Outlet, useRouterState } from "@tanstack/react-router";
import { CommandBar } from "@/components/toolbox/command-bar";
import { Sidebar } from "@/components/toolbox/sidebar";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/app")({
  component: AppLayout,
});

/** Home and the Web Directory are full-width launchpads: they bring their own chrome. */
function AppLayout() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const fullWidth =
    pathname.startsWith("/app/resources") || pathname === "/app" || pathname === "/app/";

  return (
    <div className="flex min-h-screen bg-background">
      {fullWidth ? null : <Sidebar />}
      <div className="min-w-0 flex-1">
        <div className={cn(!fullWidth && "content-shell px-5 py-8 md:px-10 md:py-10")}>
          <Outlet />
        </div>
      </div>
      {fullWidth ? null : <CommandBar />}
    </div>
  );
}
