import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { EmptyState } from "@/components/toolbox/empty-state";
import { PageHeader } from "@/components/toolbox/page-header";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ROLE_LABELS, useIsSuperAdmin, useSession, type AppRole } from "@/hooks/use-auth";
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
  role: string;
  created_at: string;
};

function AdminUsers() {
  const queryClient = useQueryClient();
  const { data: isSuperAdmin } = useIsSuperAdmin();
  const { data: session } = useSession();

  const { data } = useQuery({
    queryKey: ["admin-users"],
    queryFn: async () => {
      const { data: profiles, error } = await supabase
        .from("profiles")
        .select("id,email,display_name,plan,role,created_at")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return { users: (profiles ?? []) as Row[] };
    },
  });
  const users = data?.users ?? [];

  const setRole = useMutation({
    mutationFn: async ({ userId, role }: { userId: string; role: AppRole }) => {
      // Role writes are additionally enforced by row level security and
      // database guards: only a super admin can change these rows.
      const del = await supabase.from("user_roles").delete().eq("user_id", userId);
      if (del.error) throw del.error;
      const ins = await supabase.from("user_roles").insert({ user_id: userId, role });
      if (ins.error) throw ins.error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
      queryClient.invalidateQueries({ queryKey: ["roles"] });
      toast.success("Role updated");
    },
    onError: (error: Error) => toast.error(error.message),
  });

  return (
    <div>
      <PageHeader
        title="Users"
        description={
          isSuperAdmin
            ? "Everyone with an ioneApps Toolbox account. Only a super admin can change roles."
            : "Everyone with an ioneApps Toolbox account. Role management requires super admin."
        }
      />
      <div className="mt-7">
        {users.length ? (
          <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
            {users.map((user) => {
              const isSelf = user.id === session?.user?.id;
              const canEdit = !!isSuperAdmin && !isSelf;
              return (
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
                {canEdit ? (
                  <Select
                    value={user.role}
                    onValueChange={(role) =>
                      setRole.mutate({ userId: user.id, role: role as AppRole })
                    }
                  >
                    <SelectTrigger className="w-[150px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="user">User</SelectItem>
                      <SelectItem value="admin">Admin</SelectItem>
                      <SelectItem value="super_admin">Super Admin</SelectItem>
                    </SelectContent>
                  </Select>
                ) : (
                  <span className="rounded-full border border-border px-2.5 py-1 text-[11px] font-medium">
                    {ROLE_LABELS[user.role] ?? user.role}
                  </span>
                )}
                <span className="text-xs text-muted-foreground">
                  {new Date(user.created_at).toLocaleDateString()}
                </span>
              </div>
              );
            })}
          </div>
        ) : (
          <EmptyState icon="Users" title="No users visible" description="No accounts to show yet." />
        )}
      </div>
    </div>
  );
}