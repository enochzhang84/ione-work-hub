# My tools migration

- [x] Inspect actual source and enumerate 19 verified real candidates; no uploaded attachment was available.
- [x] Preserve /admin/tools enabled/Pro behavior; add isolated /admin/my-tools with source directory workbench, module reviews and single/batch exports.
- [x] Integrate current admin access, shared components and Quick Apps shortcut without schema changes.
- [x] Verify both pages, existing switches with persisted changes/restoration, shortcut, real directory CRUD/readback, source checksums, dependencies, exports and mobile layout.
- [x] Verify the uploaded migration bundle `LioneApps-MyTools-Migration-v1.0.zip`: archive SHA-256 matched, all manifest per-file checksums passed, 133 overlapping files byte-identical to the checkout copy, 115 new reference files archived under migration-source/lioneapps.
- [x] V1.3-B: verify database export (SHA-256 + per-file checksums + 15 tables/1,324 rows), read-only target DB check, field mapping and Dry Run report — zero ID/slug conflicts; report delivered, no import executed.
- [x] V1.3-C formal import — batch lioneapps-mytools-v1.3c-20261021: 1,324 records (266 user_data + 1,058 in 9 mytools_ tables).
- [x] V1.4 front-end My Tools window (/my-tools + Quick Apps dialog); pending: exam, bible, AI, PDF, image, network, currency, automotive modules.

# V1.6-R3 workspace
- [ ] Inspect existing home, shortcuts, software preferences, history, private drive and permissions; disclose change list before UI edits.
- [ ] Reuse owner-scoped storage for common software, shared favorites and real usage counts; no schema changes without confirmation.
- [ ] Replace home directory with fixed 45:30:25 independently scrolling workspace columns; retain search, logo, account and theme.
- [ ] Add common-software context menus and mobile actions to existing directory; preserve catalog management.
- [ ] Group and safely deduplicate built-in shortcuts; preserve custom programs, editing, My Tools dialog and admin gates.
- [ ] Connect existing private drive or add authenticated placeholder only.
- [ ] Verify persisted user flows, migration regressions, desktop/tablet/mobile and deliver accurate report.
