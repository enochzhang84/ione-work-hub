import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { EmptyState } from "@/components/toolbox/empty-state";
import { PageHeader } from "@/components/toolbox/page-header";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/admin/users")({
  head: () => ({
    meta: [
      { title: "Users — Admin Console" },
      { name: "description", content: "Manage ioneApps Toolbox user accounts." },
      { property: "og:title", content: "Users — Admin Console" },
      { property: "og:description", content: "Manage ioneApps Toolbox user accounts." },
    ],
  }),
  component: AdminUsers,
});

type Row = {
  id: string;
  email: string | null;
  display_name: string | null;
  plan: string;
  created_at: string;
};

function AdminUsers() {
  const { data } = useQuery({
    queryKey: ["admin-users"],
    queryFn: async () => {
      const [profiles, roles] = await Promise.all([
        supabase
          .from("profiles")
          .select("id,email,display_name,plan,created_at")
          .order("created_at", { ascending: false }),
        supabase.from("user_roles").select("user_id,role"),
      ]);
      if (profiles.error) throw profiles.error;
      const adminIds = new Set(
        (roles.data ?? []).filter((r) => r.role === "admin").map((r) => r.user_id),
      );
      return {
        users: (profiles.data ?? []) as Row[],
        adminIds,
      };
    },
  });
  const users = data?.users ?? [];

  return (
    <div>
      <PageHeader title="Users" description="Everyone with an ioneApps Toolbox account." />
      <div className="mt-7">
        {users.length ? (
          <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
            {users.map((user) => (
              <div
                key={user.id}
                className="flex flex-wrap items-center gap-4 border-b border-border px-5 py-4 last:border-0"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">
                    {user.display_name ?? "Unnamed"}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                </div>
                <span className="rounded-full bg-accent px-2.5 py-1 text-[11px] font-medium capitalize">
                  {user.plan}
                </span>
                <span className="rounded-full border border-border px-2.5 py-1 text-[11px] font-medium capitalize">
                  {data?.adminIds.has(user.id) ? "admin" : "user"}
                </span>
                <span className="text-xs text-muted-foreground">
                  {new Date(user.created_at).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState icon="Users" title="No users visible" description="No accounts to show yet." />
        )}
      </div>
    </div>
  );
}