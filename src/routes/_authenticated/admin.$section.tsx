import { createFileRoute } from "@tanstack/react-router";
import { EmptyState } from "@/components/toolbox/empty-state";
import { PageHeader } from "@/components/toolbox/page-header";
import { useIsSuperAdmin } from "@/hooks/use-auth";
import { useT, type TranslationKey } from "@/i18n";

export const Route = createFileRoute("/_authenticated/admin/$section")({
  head: ({ params }) => ({ meta: [
    { title: `${params.section} — ioneApps Toolbox Admin` },
    { name: "description", content: `Manage the ${params.section} section of ioneApps Toolbox.` },
    { property: "og:title", content: `${params.section} — ioneApps Toolbox Admin` },
    { property: "og:description", content: `Manage the ${params.section} section of ioneApps Toolbox.` },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: AdminSection,
});

const TITLES: Record<
  string,
  { titleKey: TranslationKey; descKey: TranslationKey; superOnly?: boolean }
> = {
  ai: { titleKey: "admin.ai", descKey: "admin.section.ai.desc" },
  plans: { titleKey: "admin.plans", descKey: "admin.section.plans.desc", superOnly: true },
  subscriptions: {
    titleKey: "admin.subscriptions",
    descKey: "admin.section.subscriptions.desc",
    superOnly: true,
  },
  usage: { titleKey: "admin.usage", descKey: "admin.section.usage.desc" },
  announcements: {
    titleKey: "admin.announcements",
    descKey: "admin.section.announcements.desc",
  },
  settings: {
    titleKey: "admin.settings",
    descKey: "admin.section.settings.desc",
    superOnly: true,
  },
  logs: { titleKey: "admin.logs", descKey: "admin.section.logs.desc", superOnly: true },
};

function AdminSection() {
  const { section } = Route.useParams();
  const t = useT();
  const { data: isSuperAdmin } = useIsSuperAdmin();
  const meta = TITLES[section];
  const title = meta ? t(meta.titleKey) : section;
  const description = meta ? t(meta.descKey) : "";

  if (meta?.superOnly && !isSuperAdmin) {
    return (
      <div>
        <PageHeader title={title} description={description} />
        <div className="mt-7">
          <EmptyState
            icon="ShieldAlert"
            title={t("admin.superOnly.title")}
            description={t("admin.superOnly.desc")}
          />
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader title={title} description={description} />
      <div className="mt-7">
        <EmptyState
          icon="Construction"
          title={t("admin.roadmap.title")}
          description={t("admin.roadmap.desc")}
        />
      </div>
    </div>
  );
}