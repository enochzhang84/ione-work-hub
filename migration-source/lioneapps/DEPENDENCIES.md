# Dependency reference

Source package.json includes exact declared versions; target owns its framework versions.

## Packages absent from inspected Workspace Hub snapshot

- `@fontsource/noto-sans-sc`: `^5.3.0`
- `browser-image-compression`: `^2.0.2`
- `cronstrue`: `^3.24.0`
- `diff`: `^9.0.0`
- `file-saver`: `^2.0.5`
- `html2canvas-pro`: `^2.3.1`
- `js-yaml`: `^5.2.0`
- `jsbarcode`: `^3.12.3`
- `jspdf`: `^4.2.1`
- `jszip`: `^3.10.1`
- `marked`: `^18.0.7`
- `opencc-js`: `^1.3.2`
- `pdf-lib`: `^1.17.1`
- `pdfjs-dist`: `^6.1.200`
- `spark-md5`: `^3.0.2`
- `ua-parser-js`: `^2.0.10`
- `xml-formatter`: `^3.7.0`

## Non-package missing/adaptation dependencies

- `src/integrations/supabase/client.server.ts` — Source-project generated connection/session configuration; use target generated client
- `src/integrations/supabase/client.ts` — Source-project generated connection/session configuration; use target generated client
- `src/components/SiteLayout.tsx` — 硬编码敏感凭据
- `src/integrations/supabase/previewAuthStorage.ts` — Source-project generated connection/session configuration; use target generated client
- `src/assets/favicon.png.asset.json` — Source-scoped asset pointer; original media bytes not included
- `src/routeTree.gen.ts` — Generated routing / configuration / forbidden artifact

- Database records, user identities/projects/media and live provider credentials were not exported.
- AI Gateway, external Bible/currency/network services and runtime media must be tested on target.
- bun:test uses the Bun runtime, not an installable package.
