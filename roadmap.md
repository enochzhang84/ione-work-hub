# My tools migration

# V1.6-A4 real app recognition and launching
- [x] Audit registered apps and source catalogs: Private Drive is existing drive /app/private-drive (placeholder); six aliases map to it, real directory is 387 entries (18 builtin, 10 toolbox, 201 My Tools, 158 websites), not 387 functioning apps.
- [x] Integrate actual registry/source identities and authenticated persisted-call resolution, observed AppLauncher window receipts and mutex-protected SDK continuation; no schema/RLS, Dock settings or business-catalog changes. Pending opens do not replay on restore; cancellation preserves earlier confirmed receipts.
- [x] Real Dock acceptance: three drive aliases open/focus/restore one window, AI focus, actual unit-converter open and 2 Meter = 6.56168 Foot, 387-entry listing, nonexistent empty result, sequential drive→AI receipts and reload persistence; 127 tests pass, latest build OK. V1 report and 28-entry pending CSV delivered; no publication, second-account/denial/crash checks remain existing blockers below.

# V1.6-A5 real Dock chat tool-call stability
- [x] Trace actual Dock send-to-answer chain: historical 23:04:49/23:05:27 gateway calls had no tool definitions and an old no-tools prompt; current preview uses all four tools. Published deployment/caller attribution is not proven from these logs.
- [x] Repair first-step clock selection, legacy tool replay boundaries and saved/browser timezone handling; add safe request/model/tool outcome diagnostics without UI, Dock, schema/RLS or business-record edits.
- [x] Verify five consecutive current-time queries, weekday and all three catalog tools through the authenticated Dock; nine saved replies survive reload, and the original no-tools conversation now executes the clock. 46 focused tests pass; latest automatic build OK.
- [x] Deliver V1 report with exact API/model, gateway evidence and limitations. No publication or next version; published-instance validation awaits a separately authorized deployment, and tool failure remains deterministic-test coverage only. Existing app:* chat links remain blocked and were not made executable.

# V1.6-A3 AI capability diagnosis and read-only tools
- [x] Diagnose real model connection: Lovable AI Gateway /v1/responses, openai/gpt-6-astra, no mock replies, server-managed prompt, owner-scoped history, classified durable errors; report written without exposing keys.
- [x] Add server-side read-only tool registry (get_system_datetime, list_available_apps, search_toolbox_apps, get_app_information) with zod validation, Responses function calling and safe tool-error results.
- [x] Replace inline prompt with server-managed Chinese-first system prompt; client sends optional IANA timezone for local time answers.
- [x] Persist tool call parts in conversation history and cancellation snapshots; 41 focused tests pass.
- [x] Browser acceptance: real time/weekday answers, 212-entry real catalog listing, converter search, 和合本圣经 found in My Tools, follow-up context retained, UI model label matches real model, reload persistence verified, zero console errors.
- [ ] Tool-failure live prompt not triggered in production path (covered by unit tests and safe-error code path only); second-account isolation and denial/recovery remain blocked as in V1.6-A.

# V1.6-A AI desktop assistant phase one
- [x] Receive the complete replacement requirements: threaded account-owned database history, Dock/window, top-bar panel, explicit central-search AI mode and AI settings.
- [x] Inspect current AI, auth, existing AI history schema and shared desktop entries: current reply is fixed; ai_history has zero rows and no conversation identifiers; existing secure AI credential and default model listing are available.
- [x] Approved plan archived; apply isolated AI conversation/message and safe service-state tables only, preserving all existing tables and policies.
- [x] Implement shared authenticated real Responses AI, persistent conversation/message UUIDs, three synchronized entrances, AI settings and specification-only future registry; add isolated generation mutex, cancellation and safe durable service-state protection without changing existing business tables.
- [x] Verify real replies/follow-up and same-thread second reply reload, distinct thread restoration, Dock/panel/search state, ordinary search zero AI calls, Stop before output and during output with saved partial reply, 409 concurrent rejection, rename/clear/delete confirmation, settings/usage, anonymous 401 and desktop/mobile light/dark; 79 focused regression tests pass, including unexpected-error finalization and delivered-partial snapshot fallback. Stop at V1.6-A; full older-tool acceptance is not claimed.
- [ ] Hosted second-account AI isolation — blocked on a second explicitly authorized test account; no arbitrary account selection, account creation or role changes. Owner RLS/grants and anonymous endpoint denial are verified, not a substitute for this check.
- [ ] Real provider-denial/credit recovery and crashed orphan recovery — no live denial was triggered and no external restoration signal is configured. Fail-closed durable state and cancellation fixtures are tested; automatic retries and manual forced release are deliberately absent pending verified safe recovery.

# V1.5-B unified desktop app launching
- [x] Inspect all eight launch sources and generate the real 228-row source inventory separately from the existing 201-row public tools catalog and deduplicated launch references.
- [x] Route desktop launches through one AppLauncher and lazy shared app-only views; preserve direct routes, app internal navigation and existing permissions/data, with one source-bound history owner.
- [x] Verify signed-in sources, eleven workspace tool windows, percentage/JSON input-output, AI shell isolation, window lifecycle, external new tabs, group menus and explicit original admin/settings access without business-data edits; 80 targeted tests pass.
- [x] Deliver exact launch counts, unavailable reasons, modified files and scoped verification evidence; stop at V1.5-B. Full acceptance of every runtime/service is not claimed; unchanged pre-existing service and multiaccount blockers remain below.

# V2.1 Smart Dock and Console
- [x] Read-only inspect the existing Dock, WindowManager, shortcut components/data/menu structure and all dependent entrances; schema evidence is source-backed, not a fresh hosted-data verification.
- [x] Prepare the corrected Console/shortcut-preservation plan with source references and 20 non-destructive acceptance checks for approval.
- [x] Implement the approved Console, three protected defaults, source-only user pins, derived running entries, state-aware menus and persistent desktop/mobile sorting; preserve original QuickApps and My Tools business views.
- [x] Verify the 11 original stored shortcut rows field-for-field, all 13 visible original opens, pin/unpin/refresh/drag/mobile-order/error rollback/window actions and unchanged favorites, histories and unrelated user_data; 37 relevant tests pass and preview diagnostics are clean.
- [ ] Verify two-account hosted Dock isolation — blocked on a second explicitly authorized test account; no account creation, role changes, logout of the active session or RLS changes are authorized. Source owner filters remain unchanged; local tests are not hosted multiuser proof.
- [x] Record exact delivery evidence and limitations; existing imported-record, exam, administration and permission restrictions remain in force. Original tool route opening is not complete feature acceptance.

# V1.4-C/C1 exam restoration
- [ ] Audit archived exam rules, real bank/settings, current authentication and unchanged RLS.
- [ ] Restore embedded C1 bank selection, real questions, navigation, countdown, submit/auto-submit, scoring and wrong-answer review for the current authorized administrator.
- [ ] Verify administrator exam flow, anonymous denial, original catalog/Pro controls and regression tests.
- [ ] Report original persistence mechanism and propose any new score storage or permission changes without applying them.

- [x] Inspect actual source and enumerate 19 verified real candidates; no uploaded attachment was available.
- [x] Preserve /admin/tools enabled/Pro behavior; add isolated /admin/my-tools with source directory workbench, module reviews and single/batch exports.
- [x] Integrate current admin access, shared components and Quick Apps shortcut without schema changes.
- [x] Verify both pages, existing switches with persisted changes/restoration, shortcut, real directory CRUD/readback, source checksums, dependencies, exports and mobile layout.
- [x] Verify the uploaded migration bundle `LioneApps-MyTools-Migration-v1.0.zip`: archive SHA-256 matched, all manifest per-file checksums passed, 133 overlapping files byte-identical to the checkout copy, 115 new reference files archived under migration-source/lioneapps.
- [x] V1.3-B: verify database export (SHA-256 + per-file checksums + 15 tables/1,324 rows), read-only target DB check, field mapping and Dry Run report — zero ID/slug conflicts; report delivered, no import executed.
- [x] V1.3-C formal import — batch lioneapps-mytools-v1.3c-20261021: 1,324 records (266 user_data + 1,058 in 9 mytools_ tables).
- [x] V1.4 front-end My Tools window (/my-tools + Quick Apps dialog); pending: exam, bible, AI, PDF, image, network, currency, automotive modules.

# V1.6-R3 workspace
- [x] Inspect existing home, shortcuts, software preferences, history, private drive and permissions; disclose change list before UI edits.
- [x] Reuse owner-scoped storage for common software, shared favorites and real usage counts; no schema migration or permission changes.
- [x] Replace home directory with fixed 45:30:25 independently scrolling workspace columns; retain search, logo, account and theme.
- [x] Add common-software context menus and mobile actions to existing directory; preserve catalog management.
- [x] Group and safely deduplicate built-in shortcuts; preserve custom programs, editing, My Tools dialog and admin gates.
- [x] Add authenticated private-drive placeholder only; no storage or file operations.
- [x] Verify persisted add/remove/favorite flows, real launch counts versus refresh, shortcut edit/dedupe, My Tools runtime/export, original Pro/enabled switches, anonymous drive denial, desktop/tablet/mobile; disclose limits in delivery report.

# V1.4 supplemental acceptance
- [x] Audit visible supplemental migration safety requirements and current front-end My Tools window without importing or changing business data; identify missing source/batch metadata on one category and partial runtime coverage.
- [x] Report actual findings and document truncation; no remediation or rollback executed.
- [x] Receive complete replacement V1.4-B runtime restoration requirements; supplemental truncated acceptance is superseded.
- [ ] Repair CMS metadata-preservation risk and determine authoritative missing metadata — deferred by V1.4-B prohibition on modifying migrated records; never guess identifiers or re-import data.

# V1.4-B runtime restoration and Desktop V2.0-A
- [x] Inspect 19 real source modules and classify all 228 entries without changing catalogs, migrated records, permissions or source snapshots.
- [x] Introduce unified lazy runtime dispatch and real source/data adapters; verify 19 distinct catalog keys and three administrator-only builder routes, not all 166 dispatchable entries.
- [x] Produce per-entry and per-module status inventory; distinguish input/output verification from untested dispatch and missing prerequisites.
- [x] Replace home three-column display with wallpaper, local clock/real selected-city weather, existing search, exact eight-icon Dock and shared application windows.
- [x] Verify single-instance focus, drag, resize, minimize, maximize/restore, visible bounds, desktop/Dock menus and desktop/tablet/mobile presentation.
- [x] Implement owner-scoped built-in wallpaper/fit/theme/city/Dock preferences and per-user non-sensitive default window geometry; preserve the existing language system.
- [x] Verify real runtime flows, independent administration/Quick Apps paths, anonymous redirects, persisted wallpaper and 61 regression tests; deliver scoped acceptance reports.
- [ ] Complete source AI tools — blocked on an authorized fail-closed service adapter and source/catalog configuration reconciliation; no model or permission substitution.
- [ ] Complete timed C1/A-B exams and durable attempts/practice history — blocked on missing target attempt schema/service and authorization; imported questions remain staff-only.
- [ ] Complete solution save/share/full-solution and migrated Photo Wall — blocked on missing authorized target schema/storage/services; existing workspace Photo Wall remains independent.
- [ ] Complete remaining source network probes — blocked on a safe authorized fixed-service integration; arbitrary host/port/header proxy remains prohibited.
- [ ] Enable wallpaper upload/private-drive file operations — blocked on absent authorized storage/module; no buckets, file tables or simulated operations added.

Acceptance limits: 166 runtime mappings are not 166 verified tools; all untested keys remain explicitly unverified in the delivery inventory. Desktop retains standalone routes and default geometry, not open-window/session state across refresh/back/forward. Previously missing CMS source/batch metadata is reported but not repaired under the prohibition on editing migrated records.
