import { createFileRoute } from "@tanstack/react-router";
import { EmptyState } from "@/components/toolbox/empty-state";
import { PageHeader } from "@/components/toolbox/page-header";

export const Route = createFileRoute("/_authenticated/admin/$section")({
  component: AdminSection,
});

const TITLES: Record<string, { title: string; description: string }> = {
  ai: { title: "AI", description: "Model routing and assistant configuration." },
  plans: { title: "Plans", description: "Free, Pro and Business plan definitions." },
  subscriptions: { title: "Subscriptions", description: "Customer subscription records." },
  usage: { title: "Usage", description: "Per-user and per-tool usage reporting." },
  announcements: { title: "Announcements", description: "In-app messages for your users." },
  settings: { title: "System Settings", description: "Global workspace configuration." },
  logs: { title: "Logs", description: "System and admin activity logs." },
};

function AdminSection() {
  const { section } = Route.useParams();
  const meta = TITLES[section] ?? { title: section, description: "" };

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