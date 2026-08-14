import { Link, useNavigate } from "@tanstack/react-router";
import { ToolIcon } from "@/components/toolbox/icon";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useProfile } from "@/hooks/use-auth";
import { useT } from "@/i18n";
import { supabase } from "@/integrations/supabase/client";

export function AccountMenu() {
  const t = useT();
  const { data: profile } = useProfile();
  const navigate = useNavigate();
  const initial = (profile?.display_name ?? profile?.email ?? "?").slice(0, 1);

  const signOut = async () => {
    await supabase.auth.signOut();
    navigate({ to: "/login" });
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={t("wd.account")}
          className="flex size-9 items-center justify-center overflow-hidden rounded-full border border-border bg-card text-xs font-semibold uppercase shadow-soft transition-shadow hover:shadow-lift"
        >
          {profile?.avatar_url ? (
            <img src={profile.avatar_url} alt="" className="size-full object-cover" />
          ) : (
            initial
          )}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel className="truncate text-xs font-normal text-muted-foreground">
          {profile?.email}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link to="/app/settings">
            <ToolIcon name="User" className="mr-2 size-4" />
            {t("wd.profile")}
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link to="/app/account">
            <ToolIcon name="CircleUser" className="mr-2 size-4" />
            {t("wd.account")}
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link to="/app/settings">
            <ToolIcon name="Settings" className="mr-2 size-4" />
            {t("wd.settings")}
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={signOut}>
          <ToolIcon name="LogOut" className="mr-2 size-4" />
          {t("wd.signOut")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
