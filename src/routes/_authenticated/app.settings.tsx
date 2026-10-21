import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/toolbox/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useProfile } from "@/hooks/use-auth";
import { LANGUAGES, useLanguage, type TranslationKey } from "@/i18n";
import { supabase } from "@/integrations/supabase/client";
import { Check, ChevronRight } from "lucide-react";

export const Route = createFileRoute("/_authenticated/app/settings")({
  head: () => ({
    meta: [
      { title: "Settings — ioneApps Toolbox" },
      { name: "description", content: "Manage your ioneApps Toolbox account and preferences." },
      { property: "og:title", content: "Settings — ioneApps Toolbox" },
      { property: "og:description", content: "Manage your ioneApps Toolbox account and preferences." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SettingsPage,
});

function SettingsPage() {
  const { data: profile } = useProfile();
  const { language, setLanguage, t } = useLanguage();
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
      toast.success(t("settings.saved"));
    },
    onError: (error: Error) => toast.error(error.message),
  });

  return (
    <div className="max-w-2xl">
      <PageHeader title={t("settings.title")} description={t("settings.desc")} />

      <div className="mt-7 space-y-4 rounded-2xl border border-border bg-card p-6 shadow-soft">
        <div className="space-y-2">
          <Label className="text-xs text-muted-foreground">{t("settings.displayName")}</Label>
          <Input value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label className="text-xs text-muted-foreground">{t("settings.email")}</Label>
          <Input value={profile?.email ?? ""} readOnly />
        </div>
        <div className="space-y-2">
          <Label className="text-xs text-muted-foreground">{t("settings.plan")}</Label>
          <Input value={profile?.plan ?? "free"} readOnly className="capitalize" />
        </div>
        <div className="space-y-2">
          <Label className="text-xs text-muted-foreground">{t("settings.role")}</Label>
          <Input value={t(`role.${profile?.role ?? "user"}` as TranslationKey)} readOnly />
        </div>
        <div className="flex gap-2 pt-2">
          <Button onClick={() => save.mutate()} disabled={!name.trim() || save.isPending}>
            {t("common.saveChanges")}
          </Button>
          <Button
            variant="secondary"
            onClick={async () => {
              await supabase.auth.signOut();
              navigate({ to: "/login" });
            }}
          >
            {t("common.signOut")}
          </Button>
        </div>
      </div>

      <h2 className="mt-10 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
        {t("settings.langRegion")}
      </h2>
      <div className="mt-4 overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
        <p className="px-5 pt-4 text-xs font-medium text-muted-foreground">
          {t("settings.language")}
        </p>
        <div className="mt-1 pb-2">
          {LANGUAGES.map((item) => (
            <button
              key={item.code}
              type="button"
              onClick={() => {
                if (item.code === language) return;
                setLanguage(item.code);
                toast.success(t("settings.languageSaved"));
              }}
              className="flex w-full items-center justify-between px-5 py-3 text-left text-sm transition-colors hover:bg-accent"
            >
              <span>{t(item.labelKey)}</span>
              {language === item.code ? (
                <Check className="size-4 text-primary" strokeWidth={2.25} />
              ) : null}
            </button>
          ))}
        </div>

        {(
          [
            ["settings.region", "settings.regionValue"],
            ["settings.dateFormat", null],
            ["settings.timeFormat", "settings.timeFormatValue"],
          ] as const
        ).map(([labelKey, valueKey]) => (
          <div
            key={labelKey}
            className="flex items-center justify-between border-t border-border px-5 py-3.5 text-sm opacity-60"
          >
            <span>{t(labelKey)}</span>
            <span className="flex items-center gap-2 text-muted-foreground">
              {valueKey ? t(valueKey) : "MM/DD/YYYY"}
              <ChevronRight className="size-4" />
            </span>
          </div>
        ))}
        <p className="border-t border-border px-5 py-3 text-[11px] text-muted-foreground">
          {t("settings.comingSoon")}
        </p>
      </div>
    </div>
  );
}