import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { PageHeader } from "@/components/toolbox/page-header";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/admin/")({
  component: AdminDashboard,
});

function Stat({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-soft">
      <p className="text-xs uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className="mt-3 text-3xl font-semibold tracking-tight">{value}</p>
    </div>
  );
}

function AdminDashboard() {
  const { data } = useQuery({
    queryKey: ["admin-stats"],
    queryFn: async () => {
      const since = new Date(Date.now() - 7 * 864e5).toISOString();
      const [users, tools, usage, newUsers, active, ai] = await Promise.all([
        supabase.from("profiles").select("id", { count: "exact", head: true }),
        supabase.from("tools").select("id", { count: "exact", head: true }),
        supabase.from("recent_tools").select("id", { count: "exact", head: true }),
        supabase.from("profiles").select("id", { count: "exact", head: true }).gte("created_at", since),
        supabase
          .from("recent_tools")
          .select("user_id", { count: "exact", head: true })
          .gte("used_at", since),
        supabase.from("ai_history").select("id", { count: "exact", head: true }),
      ]);
      return {
        users: users.count ?? 0,
        tools: tools.count ?? 0,
        usage: usage.count ?? 0,
        newUsers: newUsers.count ?? 0,
        active: active.count ?? 0,
        ai: ai.count ?? 0,
      };
    },
  });

  return (
    <div>
      <PageHeader title="Dashboard" description="Live numbers from your workspace." />
      <div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <Stat label="Total Users" value={data?.users ?? 0} />
        <Stat label="Active Users (7d)" value={data?.active ?? 0} />
        <Stat label="Total Tools" value={data?.tools ?? 0} />
        <Stat label="Tool Usage" value={data?.usage ?? 0} />
        <Stat label="New Users (7d)" value={data?.newUsers ?? 0} />
        <Stat label="AI Usage" value={data?.ai ?? 0} />
      </div>
    </div>
  );
}