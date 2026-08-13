import { createFileRoute } from "@tanstack/react-router";
import { EmptyState } from "@/components/toolbox/empty-state";
import { PageHeader } from "@/components/toolbox/page-header";
import { useIsSuperAdmin } from "@/hooks/use-auth";

export const Route = createFileRoute("/_authenticated/admin/$section")({
  component: AdminSection,
});

const TITLES: Record<string, { title: string; description: string; superOnly?: boolean }> = {
  ai: { title: "AI", description: "Model routing and assistant configuration." },
  plans: { title: "Plans", description: "Free, Pro and Business plan definitions.", superOnly: true },
  subscriptions: {
    title: "Subscriptions",
    description: "Customer subscription records.",
    superOnly: true,
  },
  usage: { title: "Usage", description: "Per-user and per-tool usage reporting." },
  announcements: { title: "Announcements", description: "In-app messages for your users." },
  settings: {
    title: "System Settings",
    description: "Global workspace configuration.",
    superOnly: true,
  },
  logs: { title: "Logs", description: "System and admin activity logs.", superOnly: true },
};

function AdminSection() {
  const { section } = Route.useParams();
  const { data: isSuperAdmin } = useIsSuperAdmin();
  const meta = TITLES[section] ?? { title: section, description: "" };

  if (meta.superOnly && !isSuperAdmin) {
    return (
      <div>
        <PageHeader title={meta.title} description={meta.description} />
        <div className="mt-7">
          <EmptyState
            icon="ShieldAlert"
            title="Super admin only"
            description="This module can only be managed by a super admin."
          />
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader title={meta.title} description={meta.description} />
      <div className="mt-7">
        <EmptyState
          icon="Construction"
          title="Planned for a later phase"
          description="This module is part of the roadmap and has no data yet."
        />
      </div>
    </div>
  );
}