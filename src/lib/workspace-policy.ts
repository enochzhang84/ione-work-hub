export const WORKSPACE_COLUMNS = [45, 30, 25] as const;
export const COMMON_KIND = "workspace.common-software";
export const LAUNCH_KIND = "workspace.launch";

export type UsageEntry = { key: string; at: string; count: number | null };
export function sortUsage<T extends UsageEntry>(rows: T[], mode: "recent" | "frequency") {
  return [...rows].sort((a, b) =>
    (mode === "frequency" ? (b.count ?? 0) - (a.count ?? 0) : 0) ||
    new Date(b.at).getTime() - new Date(a.at).getTime(),
  );
}
export function commonKeys(rows: { fields: unknown }[]) {
  return [...new Set(rows.flatMap(({ fields }) => {
    if (!fields || typeof fields !== "object" || !("site_key" in fields)) return [];
    return typeof fields.site_key === "string" && /^(public|user):.+/.test(fields.site_key) ? [fields.site_key] : [];
  }))];
}

type Shortcut = { id: string; item_type: string; item_id: string | null; url: string | null };
export function shortcutGroup(app: Shortcut): "tools" | "personal" | "system" {
  if (app.item_type === "system_page" && ["/my-tools", "/admin/my-tools"].includes(app.url ?? "")) return "tools";
  if (/^\/admin(?:\/|$)/.test(app.url ?? "") || app.url === "/app/settings") return "system";
  return ["/app/favorites", "/app/recent", "/app/data", "/app/account"].includes(app.url ?? "") ? "personal" : "tools";
}
// Only confirmed system-page duplicates are hidden; custom/user programs are never deduplicated.
export function dedupeSystemShortcuts<T extends Shortcut>(apps: T[], admin: boolean): T[] {
  const seen = new Set<string>();
  return apps.filter(app => {
    if (/^\/admin(?:\/|$)/.test(app.url ?? "") && !admin) return false;
    if (app.item_type !== "system_page") return true;
    const route = (app.url ?? "").replace(/\/$/, "") || "/app";
    const canonical = ["/admin/my-tools", "/my-tools"].includes(route) ? "/my-tools" : route;
    if (seen.has(canonical)) return false;
    seen.add(canonical);
    return true;
  });
}