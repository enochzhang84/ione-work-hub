<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

# Architecture rules
- Keep imported LioneApps administration under /admin/my-tools with its own component and server-function namespace; the existing /admin/tools catalog remains independent to prevent catalog regressions.
- Preserve source module inventory, dependency metadata and prebuilt ZIP payloads as immutable server-only snapshots; serve them only after current-user admin/super_admin authorization and digest-bound confirmation because deployed Workers cannot scan a source filesystem.
- Store migrated CMS pages, categories, items, plugins, product modules and settings as owner-scoped namespaced records in user_data.fields (original IDs as row id + source_id); C1 exam and solution-builder data live in staff-only mytools_-prefixed tables tagged with import_batch_id; never write to the existing tools/tool_categories catalog.
- Source-module archives are review packages, not installed plugins; keep source repository/install placeholders disabled and disclose missing runtime/database dependencies.
- Keep preserved upstream source under migration-source outside the compiled and served app, and migration integrity tests under scripts; archive-only dependencies must not enter the current client or server graph.
- Front-end /my-tools and the Quick Apps My Tools window read the catalog only through the read-only getMyToolsCatalog (visible, display-safe fields); ported pure-browser source modules live under my-tools/runtime and every other app:* key shows an explicit not-migrated state.
