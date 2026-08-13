import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Sign in — ioneApps Toolbox" },
      {
        name: "description",
        content: "Sign in to ioneApps Toolbox. Your tools. Your data. One workspace.",
      },
      { property: "og:title", content: "Sign in — ioneApps Toolbox" },
      { property: "og:description", content: "Your tools. Your data. One workspace." },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const signIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    navigate({ to: "/app" });
  };

  const google = async () => {
    const result = await lovable.auth.signInWithOAuth("google", {
      redirect_uri: window.location.origin,
    });
    if (result.error) {
      toast.error("Google sign-in failed. Please try again.");
      return;
    }
    if (result.redirected) return;
    navigate({ to: "/app" });
  };

  const forgot = async () => {
    if (!email) {
      toast.error("Enter your email first");
      return;
    }
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/login`,
    });
    if (error) toast.error(error.message);
    else toast.success("Password reset email sent");
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background px-5 py-16">
      <div className="w-full max-w-[400px]">
        <div className="text-center">
          <h1 className="text-3xl font-semibold tracking-tight">ioneApps Toolbox</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Your tools. Your data. One workspace.
          </p>
        </div>

        <form
          onSubmit={signIn}
          className="mt-10 space-y-4 rounded-3xl border border-border bg-card p-7 shadow-soft"
        >
          <div className="space-y-2">
            <Label htmlFor="email" className="text-xs text-muted-foreground">
              Email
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
              Password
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
            {loading ? "Signing in..." : "Sign In"}
          </Button>
          <Button type="button" variant="secondary" className="w-full" onClick={google}>
            Continue with Google
          </Button>
          <div className="flex items-center justify-between pt-1 text-xs">
            <button type="button" onClick={forgot} className="text-muted-foreground hover:text-foreground">
              Forgot Password
            </button>
            <Link to="/register" className="font-medium text-primary hover:underline">
              Create Account
            </Link>
          </div>
        </form>
      </div>
    </main>
  );
}