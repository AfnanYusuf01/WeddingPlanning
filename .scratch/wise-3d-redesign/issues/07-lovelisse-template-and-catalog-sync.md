# 07: Lovelisse 3D Template & Full Catalog, Registry, Seed, & Seam 2 Tests Sync

**What to build:** Add the `lovelisse` wedding `Template` modeled after `https://lovelisse.unweb.id/reyhan-rahayu/?to=Nama+Tamu`, register all 5 new templates (`traditional-java`, `seri-kesuma`, `romantic-gothic`, `luxurious-javanese`, `lovelisse`) alongside the original 3 MVP templates across `registry.ts`, `SEED_PRODUCTS`, Supabase seed SQL files, SVG thumbnails, `Core Platform` showcase configs, and Seam 2 tests so all 8 templates are live, selectable, previewable, and tested end-to-end.

**Blocked by:**
- 05: Javanese Heritage 3D Wedding Templates
- 06: Seri Kesuma & Romantic Gothic 3D Wedding Templates

**Status:** resolved

## Comments

- Implemented `lovelisse` template, 5 template thumbnail SVGs, 5 idempotent Supabase SQL seed files, `registry.ts` dynamic registrations, `SEED_PRODUCTS` updates, landing catalog visuals (`Semua (8)`), and expanded Seam 2 contract tests covering all 8 templates (67 tests in `@adans/invitations`, 126 tests total across 20 test files). Verified `pnpm turbo run build --force && pnpm turbo run typecheck test --force` exits `0`.

## Scope
- `apps/invitations/src/templates/lovelisse/`:
  - `config.ts` (`slug: "lovelisse"`, `name: "Lovelisse"`, `category: "botanical"`, `tagline: "Reyhan & Rahayu Romantic Pearl"`, `defaultPrice: 139000`, `defaultSections: DEFAULT_SECTIONS`, bespoke Reyhan & Rahayu `dummyData` compatible with `@adans/shared`)
  - `ornaments.tsx`, `index.tsx` (`AmbientParticles`, `Section3DReveal`, `overflow-x-clip`), `sections/{Cover,Quote,Couple,Events,Gallery,Gifts,Rsvp}.tsx` (Palette: Pearl Blush `#FAF5F2` / `#F3EAE5`, Dusty Rosewood `#7D4E4D`, Soft Champagne Gold `#C8A27C`, Espresso Rose Ink `#2C1E1E`)
- `apps/invitations/src/templates/registry.ts`: Register `traditional-java`, `seri-kesuma`, `romantic-gothic`, `luxurious-javanese`, `lovelisse` in `TEMPLATE_CONFIGS`, `TEMPLATE_LOADERS`, and `TEMPLATE_DYNAMIC_COMPONENTS`.
- `packages/core/src/adapters/memory-persistence.ts`: Add all 5 new public active `template` products to `SEED_PRODUCTS`.
- `packages/database/seeds/product_template_*.sql`: Add idempotent `ON CONFLICT (slug) DO UPDATE` SQL seed files for each of the 5 templates.
- `apps/platform/public/images/templates/*.svg`: Add bespoke 9:16 preview thumbnail SVGs for all 5 new templates.
- `apps/platform/src/components/landing/{landing-data.ts,template-spotlight.tsx}`: Add `TEMPLATE_VISUAL_CONFIGS` and `SPOTLIGHT_COPY` metadata so landing cards, filters (`Semua (8)`), and spotlight preview render dedicated artwork for every template.
- `apps/invitations/tests/all-templates.test.tsx` & `apps/platform/tests/landing-page.test.tsx`: Expand Seam 2 contract coverage to all 8 templates and verify `"Semua (8)"` count.

## Verification
- `pnpm turbo run typecheck test build --force` passes cleanly across all 14 tasks.
