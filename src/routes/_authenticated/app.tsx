import { createFileRoute, Outlet } from "@tanstack/react-router";
import { CommandBar } from "@/components/toolbox/command-bar";
import { Sidebar } from "@/components/toolbox/sidebar";

export const Route = createFileRoute("/_authenticated/app")({
  component: AppLayout,
});

function AppLayout() {
  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <div className="min-w-0 flex-1">
        <div className="content-shell px-5 py-8 md:px-10 md:py-10">
          <Outlet />
        </div>
      </div>
      <CommandBar />
    </div>
  );
}