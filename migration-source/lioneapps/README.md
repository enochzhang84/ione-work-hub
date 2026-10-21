# LioneApps MyTools migration source export v1.0

This is an export-only source bundle from Lione Apps, intended for Workspace Hub at `/admin/my-tools`. No migration, installation, database connection, data export, or source-project modification was performed.

## Scope and limitations
- Actual `/admin/tools` React/TypeScript page and its reachable admin UI, tool CRUD functions, shared components/hooks/styles and relevant tool route families.
- All 19 real candidate module entry sets are present. `manifest.json` records each module's private/shared files, exact entry coverage and exclusions. These are review candidates, not guaranteed portable packages.
- Module Manager V1.0 and V1.1 UI, offline scanners, source ZIP builder, server-side review/confirmation/download functions, and current generated metadata and embedded ZIP snapshots are included. Embedded ZIPs were decoded, CRC-checked and source-screened. They represent SOURCE inventory, not a rebuilt target deployment.
- 12 directly referenced committed image files are included; runtime database/storage/IndexedDB media and source-scoped favicon bytes are not.
- `src/components/SiteLayout.tsx` is intentionally omitted because it contains a hard-coded sensitive credential. Its imports remain unchanged; adapt to the target layout before compilation. No fake replacement was supplied.
- Source-generated connection/session files and the generated route tree are omitted; use target equivalents. Auth middleware/types without connection values are included as reference. Never replace target connection configuration.
- Source auth bootstrap code is reference only; do NOT activate first-admin bootstrap on Workspace Hub. Use existing admin/super_admin authorization.
- There are no database records, user projects, uploaded user media, secrets, passwords, sessions or `.env` files in this package. Public contact defaults and synthetic examples remain part of original source.

## Database
`database/schema-reference/` contains SQL structure statements extracted from source history, not a ready-to-run migration set. `database/extraction-report.json` lists preserved and excluded statement types. Inserts, updates, deletes, COPY, DO blocks and other non-schema top-level statements are excluded. Function definitions retain business DML in their bodies: creating a function is not importing records. Some source lifecycle triggers/reference constraints mention managed schemas; review them and target policies, rather than running this folder blindly. History includes unrelated/shared platform schema because its full dependency ordering cannot safely be inferred from text matching.

## Runtime layout
Actual server code remains at its original `src/lib/*.functions.ts`, `src/lib/*.server.ts`, `src/server.ts` and middleware paths; there is no separate source `server/` directory, so no fabricated server folder was added. Scripts execute offline; deployed Workers must not scan a filesystem. Preserve authenticated admin checks, private/no-store responses and digest-bound explicit download confirmation.

See INSTALL.md for adaptation, DEPENDENCIES.md for required packages, and manifest.json for checksums and every omission. This bundle is NOT an installed or verified migration.
