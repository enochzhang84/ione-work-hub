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
- Personal common-software membership uses deterministic owner-bound user_data IDs under workspace.common-software; append-only workspace.launch rows extend existing recent_tools without inventing historic counts or altering catalog schemas.
- Tool launch recording occurs only in app-layout anchor activation or explicit programmatic navigation; route mounting, refresh, sorting and rendering never record launches, preventing double counting.
- Unified desktop launches retain the selected source identity and resolve exactly one existing history owner, so duplicate URLs and internal resource links cannot misattribute or double-count usage.
- Shortcut deduplication is display-only for confirmed system_page routes; preserve custom entries and stored rows, keep required fallback entries, and dispatch the existing My Tools dialog independently from its protected management page.
- Desktop AppLauncher normalizes routes and catalog identities into single-instance windows with lazy shared business views; original leaf routes reuse these views, while external sites open new tabs and administration requires an explicit entry, preventing duplicated layouts or business logic.
- Desktop and Dock context menus render above the persistent system bar/Dock and ignore non-primary click selection so opening right-button release cannot invoke a window action.
- Desktop preferences use a separate owner-scoped user_data kind and merge existing fields; only non-sensitive window geometry is cached locally to preserve unrelated account settings.
- Smart Dock stores source references only inside the existing owner-scoped desktop preference record; its Console wraps the original QuickApps component and running state derives solely from WindowManager, so pin/unpin cannot alter application, shortcut, favorite or history records.
- Imported exam and builder reads enforce current staff authorization through the caller's RLS client; practice lists omit answer keys and check one submitted answer server-side without writing imported records. Builder routes reuse source selectors and pure calculations; save/share remain disabled until their schema is authorized.
- C1 exams share one embedded runtime and a public login-only entry; all question/settings/grading handlers enforce authenticated staff access through the caller's RLS client, return no answer keys before submission, and never persist attempts until a score-storage proposal is approved. Catalog-managed signs settings remain distinct from source mock-hub presets.
- PDF rendering uses the browser-only legacy PDF.js distribution and its matching worker to retain compatibility with supported browsers; imports stay inside the event-driven loader.
- Network IP and DNS lookups use authenticated, schema-validated fixed providers with redirects rejected; arbitrary host, port and header probes remain unavailable to prevent an unrestricted proxy.
- Custom website Dock shortcuts are stored as source 'link' pins (name + validated http/https url) inside the existing owner-scoped Dock pins; My Tools and existing apps are added as plain source references so no catalog or app data is copied.
- Phase-one AI uses one account-keyed shared Chat instance and route-derived conversation identity across desktop/panel/search/direct pages; owner-scoped AI tables and server-authenticated Responses streaming preserve private history without touching existing catalogs, ai_history or desktop preferences.
- AI service-state writes are privileged only after request authentication and conversation ownership validation; shared failure rows use fixed safe categories, and provider denials persist across requests without exposing account-specific diagnostics.
- AI generation acquires an atomic owner-scoped conversation mutex before reading context; clear/delete/rename reject active requests, and one shared finalizer persists completion or interrupted status and releases the mutex on pre-handoff failures, stream EOF/errors and cancellation. No timed paid retry is enabled; server tools remain read-only (datetime and catalog reads, zod-validated, no writes or arbitrary commands); crashed orphan recovery requires explicit verified action.
- AI cancellation fallback snapshots only delivered UI text/reasoning/tool parts and the assistant message ID; use it when the SDK skips its finish callback so partial replies survive reload without inventing output.
- AI clock queries force the existing clock tool on the first model step and return to automatic choice on continuation; one request-local tool executor logs allowlisted metadata only, while history retains SDK step boundaries and reconstructs legacy replay boundaries in memory without rewriting stored rows.
- AI app recognition projects the existing desktop route registry and owner-visible catalogs into stable source identities with alias-only matching; client open_toolbox_app calls resolve only persisted owner-bound tool IDs, launch through AppLauncher, and submit narrow observed window receipts for mutex-protected SDK continuation, preventing arbitrary routes, duplicate apps and fabricated success. Pending launches never execute on history restore; Private Drive remains an explicitly disclosed placeholder.
