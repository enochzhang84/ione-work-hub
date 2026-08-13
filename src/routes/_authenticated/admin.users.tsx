import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { EmptyState } from "@/components/toolbox/empty-state";
import { PageHeader } from "@/components/toolbox/page-header";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/admin/users")({
  component: AdminUsers,
});

type Row = {
  id: string;
  email: string | null;
  display_name: string | null;
  plan: string;
  role: string;
  created_at: string;
};

function AdminUsers() {
  const { data: users = [] } = useQuery({
    queryKey: ["admin-users"],
    queryFn: async (): Promise<Row[]> => {
      const { data, error } = await supabase
        .from("profiles")
        .select("id,email,display_name,plan,role,created_at")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as Row[];
    },
  });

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
                  {user.role}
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