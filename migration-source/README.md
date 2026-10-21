# LioneApps My Tools migration

## Scope and source

- Source project: LioneApps, `2d130cc1-09ab-4f39-8d01-2f4f7d2dede4`, read-only checkout at commit `e527b1b3`.
- The official export bundle `LioneApps-MyTools-Migration-v1.0.zip` (248 files) was received and verified: archive SHA-256 `9d797826554527ba4e67914e85b8b78e85051c78c8a52de3bee91998cc8f73b0` matches the user-supplied digest, every per-file SHA-256 in its `manifest.json` passes, and all 133 files overlapping the earlier checkout copy are byte-identical. Its 115 additional files (manifest, extraction report, schema-reference SQL, scan/export scripts, extra routes and assets) are archived under `lioneapps/`; the bundle confirms 19 modules, export-only scope, and no database records, secrets or sessions.
- `/admin/tools` retains the destination's existing enabled/Pro catalog management. `/admin/my-tools` is separate and reuses the current authenticated admin shell.
- The upstream tool-directory workbench is adapted to isolated owner-scoped records in existing `user_data.fields`. No database migration was applied, and no original catalog, roles, favorites or recent-use code was replaced.
- Nineteen real upstream candidates, dependency manifests, export snapshots and source ZIPs are preserved. The `lioneapps/` directory is an audit copy, not a second application or an executable route tree.

## Candidates

`calculator`, `converter`, `currency`, `bible`, `c1-exam`, `c1-bank`, `automotive`, `photo-wall`, `solution-builder`, `ai-tools`, `dev-tools`, `text-tools`, `image-tools`, `pdf-tools`, `file-hash`, `network-tools`, `lookup-tools`, `time-tools`, `simple-tools`.

## Verified behavior

- Current super-admin opens both administration pages and enters My Tools from Quick Apps.
- Original Pro and enabled switches persist changes after reload and were restored to their original values.
- Real directory page/category/tool/child creation and editing persist; tool content reads back after reload; deletion is verified. Only test-created records were removed afterwards.
- Module inventory lists nineteen candidates, supports source-path search, dependency detail, preview, selection and batch export.
- Single calculator ZIP and combined calculator/converter ZIP downloaded through the authenticated UI and contain the corresponding real source roots.
- Twenty-six retained regression tests pass with 702 concrete assertions, including per-file SHA-256 and source byte comparisons across every candidate ZIP.
- Desktop and 390px mobile layouts checked; module tables scroll within their frame rather than widening the document. Logged-out My Tools navigation redirects to the existing login page. No browser page errors were observed.

## Incomplete or deliberately excluded

1. **Source directory records are not imported.** Checkout contains code, not private source database rows. To import the existing pages, categories and tool entries, export them as CSV in the source project's chat and upload those files here.
2. **The migration bundle contains no record export.** Its README and `database/extraction-report.json` confirm export-only scope: schema-reference SQL excludes inserts/updates/COPY, and no CSV/JSON record files are included. Directory records still require a per-table CSV export from the source project.
3. **These are source-review packages, not standalone installed modules.** `installable=false` is retained. Repository/version persistence, ZIP installation, activation, uninstallation, backup and rollback were disabled placeholders in the upstream implementation and remain disabled.
4. **Source public directory/preview routes are not activated.** Directory visibility/development status and content fields are saved as metadata. They do not alter the destination's public catalog or install tool runtimes.
5. **Private runtime dependencies are not automatically migrated.** Exam banks require their original question records/tables; Solution Builder requires its product/configuration tables; AI and currency depend on their original service configuration. Source client credentials, sessions, managed connection files and database records are not transferred.
6. **Source exclusions remain explicit.** `src/components/SiteLayout.tsx` is excluded by the upstream export security filter; source `src/integrations/supabase/{client.ts,client.server.ts,public-server.ts,auth-middleware.ts,previewAuthStorage.ts,types.ts}` are platform-owned references, not imported connections. History migrations containing data or role writes are excluded. Full per-module excluded-path/reason lists are available in the export precheck and portability audit.

## Tests

Run `bun test scripts/my-tools-migration.test.ts`. Do not run upstream source scripts, install its archived package.json, apply its historical migrations, or import its original route tree into the current app.