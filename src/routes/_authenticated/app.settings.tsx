import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/toolbox/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ROLE_LABELS, useProfile } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/app/settings")({
  head: () => ({
    meta: [
      { title: "Settings — ioneApps Toolbox" },
      { name: "description", content: "Manage your ioneApps Toolbox account and preferences." },
      { property: "og:title", content: "Settings — ioneApps Toolbox" },
      { property: "og:description", content: "Manage your ioneApps Toolbox account and preferences." },
    ],
  }),
  component: SettingsPage,
});

function SettingsPage() {
  const { data: profile } = useProfile();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [name, setName] = useState("");

  useEffect(() => {
    setName(profile?.display_name ?? "");
  }, [profile?.display_name]);

  const save = useMutation({
    mutationFn: async () => {
      const { error } = await supabase
        .from("profiles")
        .update({ display_name: name })
        .eq("id", profile!.id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profile"] });
      toast.success("Profile updated");
    },
    onError: (error: Error) => toast.error(error.message),
  });

  return (
    <div className="max-w-2xl">
      <PageHeader title="Settings" description="Your account and workspace preferences." />

      <div className="mt-7 space-y-4 rounded-2xl border border-border bg-card p-6 shadow-soft">
        <div className="space-y-2">
          <Label className="text-xs text-muted-foreground">Display name</Label>
          <Input value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label className="text-xs text-muted-foreground">Email</Label>
          <Input value={profile?.email ?? ""} readOnly />
        </div>
        <div className="space-y-2">
          <Label className="text-xs text-muted-foreground">Plan</Label>
          <Input value={profile?.plan ?? "free"} readOnly className="capitalize" />
        </div>
        <div className="space-y-2">
          <Label className="text-xs text-muted-foreground">Role</Label>
          <Input value={ROLE_LABELS[profile?.role ?? "user"] ?? "User"} readOnly />
        </div>
        <div className="flex gap-2 pt-2">
          <Button onClick={() => save.mutate()} disabled={!name.trim() || save.isPending}>
            Save changes
          </Button>
          <Button
            variant="secondary"
            onClick={async () => {
              await supabase.auth.signOut();
              navigate({ to: "/login" });
            }}
          >
            Sign out
          </Button>
        </div>
      </div>
    </div>
  );
}