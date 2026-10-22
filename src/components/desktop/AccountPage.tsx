import { PageHeader } from "@/components/toolbox/page-header";
import { useProfile, useRoles, ROLE_LABELS } from "@/hooks/use-auth";
import { useT } from "@/i18n";

export function AccountPage() {
  const t = useT();
  const { data: profile } = useProfile();
  const { data: roles = [] } = useRoles();
  const topRole = roles.includes("super_admin")
    ? "super_admin"
    : roles.includes("admin")
      ? "admin"
      : "user";

  const rows: Array<[string, string]> = [
    [t("account.displayName"), profile?.display_name ?? "—"],
    [t("account.email"), profile?.email ?? "—"],
    [t("account.role"), ROLE_LABELS[topRole] ?? topRole],
    [t("account.plan"), profile?.plan ?? "free"],
  ];

  return (
    <div className="max-w-2xl">
      <PageHeader title={t("account.title")} description={t("account.desc")} />
      <div className="mt-7 divide-y divide-border rounded-2xl border border-border bg-card shadow-soft">
        {rows.map(([label, value]) => (
          <div key={label} className="flex items-center justify-between gap-4 px-5 py-4">
            <span className="text-sm text-muted-foreground">{label}</span>
            <span className="truncate text-sm font-medium capitalize">{value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
