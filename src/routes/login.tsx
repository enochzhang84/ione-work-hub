import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LanguageSwitch } from "@/components/toolbox/language-switch";
import { useT } from "@/i18n";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { examReturnPath } from '@/lib/my-tools/exam-entry';
import { useSession } from '@/hooks/use-auth';

export const Route = createFileRoute("/login")({
  validateSearch: (search: { returnTo?: unknown }): {returnTo?: '/my-tools/c1-exam' | '/app'} => ({ returnTo: examReturnPath(search.returnTo) }),
  head: () => ({
    meta: [
      { title: "Sign in — ioneApps Toolbox" },
      {
        name: "description",
        content: "Sign in to ioneApps Toolbox. Your tools. Your data. One workspace.",
      },
      { property: "og:title", content: "Sign in — ioneApps Toolbox" },
      { property: "og:description", content: "Your tools. Your data. One workspace." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const t = useT();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const returnTo = examReturnPath(Route.useSearch().returnTo);
  const session = useSession();
  useEffect(() => {
    if (returnTo === '/my-tools/c1-exam' && session.data) void navigate({to:returnTo,replace:true});
  }, [returnTo,session.data,navigate]);

  const signIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    navigate({ to: returnTo });
  };

  const google = async () => {
    const result = await lovable.auth.signInWithOAuth("google", {
      redirect_uri: returnTo === '/my-tools/c1-exam' ? `${window.location.origin}/my-tools/c1-exam` : window.location.origin,
    });
    if (result.error) {
      toast.error(t("auth.googleFailed"));
      return;
    }
    if (result.redirected) return;
    navigate({ to: returnTo });
  };

  const forgot = async () => {
    if (!email) {
      toast.error(t("auth.enterEmailFirst"));
      return;
    }
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/login`,
    });
    if (error) toast.error(error.message);
    else toast.success(t("auth.resetSent"));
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
          onSubmit={signIn}
          className="mt-10 space-y-4 rounded-3xl border border-border bg-card p-7 shadow-soft"
        >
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
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? t("auth.signingIn") : t("auth.signIn")}
          </Button>
          <Button type="button" variant="secondary" className="w-full" onClick={google}>
            {t("auth.google")}
          </Button>
          <div className="flex items-center justify-between pt-1 text-xs">
            <button type="button" onClick={forgot} className="text-muted-foreground hover:text-foreground">
              {t("auth.forgot")}
            </button>
            <Link to="/register" className="font-medium text-primary hover:underline">
              {t("auth.createAccount")}
            </Link>
          </div>
        </form>
      </div>
    </main>
  );
}