import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LanguageSwitch } from "@/components/toolbox/language-switch";
import { useT } from "@/i18n";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";

export const Route = createFileRoute("/register")({
  head: () => ({
    meta: [
      { title: "Create account — ioneApps Toolbox" },
      {
        name: "description",
        content: "Create your ioneApps Toolbox workspace for tools, data and templates.",
      },
      { property: "og:title", content: "Create account — ioneApps Toolbox" },
      { property: "og:description", content: "Your tools. Your data. One workspace." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: RegisterPage,
});

function RegisterPage() {
  const t = useT();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/app`,
        data: { display_name: name },
      },
    });
    setLoading(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success(t("auth.accountCreated"));
    navigate({ to: "/app" });
  };

  const google = async () => {
    const result = await lovable.auth.signInWithOAuth("google", {
      redirect_uri: window.location.origin,
    });
    if (result.error) {
      toast.error(t("auth.googleFailed"));
      return;
    }
    if (result.redirected) return;
    navigate({ to: "/app" });
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background px-5 py-16">
      <div className="fixed right-5 top-5">
        <LanguageSwitch />
      </div>
      <div className="w-full max-w-[400px]">
        <div className="text-center">
          <h1 className="text-3xl font-semibold tracking-tight">{t("brand.name")}</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {t("brand.tagline")}
          </p>
        </div>
        <form
          onSubmit={submit}
          className="mt-10 space-y-4 rounded-3xl border border-border bg-card p-7 shadow-soft"
        >
          <div className="space-y-2">
            <Label htmlFor="name" className="text-xs text-muted-foreground">
              {t("auth.name")}
            </Label>
            <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email" className="text-xs text-muted-foreground">
              {t("auth.email")}
            </Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password" className="text-xs text-muted-foreground">
              {t("auth.password")}
            </Label>
            <Input
              id="password"
              type="password"
              autoComplete="new-password"
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? t("auth.creating") : t("auth.createAccount")}
          </Button>
          <Button type="button" variant="secondary" className="w-full" onClick={google}>
            {t("auth.google")}
          </Button>
          <p className="pt-1 text-center text-xs text-muted-foreground">
            {t("auth.haveAccount")}{" "}
            <Link to="/login" className="font-medium text-primary hover:underline">
              {t("auth.signIn")}
            </Link>
          </p>
        </form>
      </div>
    </main>
  );
}