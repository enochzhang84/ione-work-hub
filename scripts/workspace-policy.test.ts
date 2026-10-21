import { describe, expect, test } from "bun:test";
import { WORKSPACE_COLUMNS, commonKeys, sortUsage, dedupeSystemShortcuts, shortcutGroup } from "../src/lib/workspace-policy";

describe("V1.6-R3 workspace rules", () => {
  test("fixed columns are 45 / 30 / 25", () => expect(WORKSPACE_COLUMNS).toEqual([45, 30, 25]));
  test("common software forbids duplicate resource keys", () => expect(commonKeys([{ fields: { site_key: "public:a" } }, { fields: { site_key: "public:a" } }, { fields: { site_key: "user:a" } }])).toEqual(["public:a", "user:a"]));
  const rows = [{ key: "a", at: "2026-10-21T10:00:00Z", count: 3 }, { key: "b", at: "2026-10-21T12:00:00Z", count: 3 }, { key: "c", at: "2026-10-21T11:00:00Z", count: 4 }];
  test("default recent sort uses last launch", () => expect(sortUsage(rows, "recent").map(r => r.key)).toEqual(["b", "c", "a"]));
  test("frequency sorts by count then last launch", () => expect(sortUsage(rows, "frequency").map(r => r.key)).toEqual(["c", "b", "a"]));
  test("sorting and rerendering never change launch counts", () => {
    const before = rows.map(r => ({ ...r }));
    sortUsage(rows, "frequency"); sortUsage(rows, "recent");
    expect(rows).toEqual(before);
    expect(rows.map(r => r.count)).toEqual([3, 3, 4]);
  });
  const apps = [
    { id: "1", item_type: "system_page", item_id: "resources", url: "/app/resources" },
    { id: "2", item_type: "system_page", item_id: "resources", url: "/app/resources/" },
    { id: "3", item_type: "custom", item_id: null, url: "/app/resources" },
    { id: "4", item_type: "system_page", item_id: "tools", url: "/app/tools" },
    { id: "5", item_type: "system_page", item_id: "account", url: "/app/account" },
    { id: "6", item_type: "system_page", item_id: "data", url: "/app/data" },
    { id: "7", item_type: "system_page", item_id: "admin", url: "/admin" },
  ];
  test("dedupe only confirmed builtins, preserving custom and distinct tools/account/data", () => expect(dedupeSystemShortcuts(apps, true).map(a => a.id)).toEqual(["1", "3", "4", "5", "6", "7"]));
  test("non-admin has no management shortcut", () => expect(dedupeSystemShortcuts(apps, false).map(a => a.id)).not.toContain("7"));
  test("shortcuts classify into three groups", () => expect([shortcutGroup(apps[0]), shortcutGroup(apps[4]), shortcutGroup(apps[6])]).toEqual(["tools", "personal", "system"]));
  test("legacy My Tools management shortcut opens in Tools group", () => expect(shortcutGroup({ id: "old", item_type: "system_page", item_id: "my-tools", url: "/admin/my-tools" })).toBe("tools"));
});