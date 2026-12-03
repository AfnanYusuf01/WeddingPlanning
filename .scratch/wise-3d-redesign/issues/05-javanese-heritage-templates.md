# 05: Javanese Heritage 3D Wedding Templates (`traditional-java` & `luxurious-javanese`)

**What to build:** Add two Javanese luxury wedding `Template` modules under `apps/invitations/src/templates/` inspired 1-to-1 by the aesthetics, palettes, typography, and motion of `https://our-wedding.link/design/traditional-java` and `https://our-wedding.link/design/luxurious-javanese`, upgraded with interactive 3D depth frames, floating `AmbientParticles`, `Section3DReveal` scroll entrances, and 100% mobile responsiveness (`390x844`, `overflow-x-clip`).

**Status:** resolved

## Comments

- Implemented by BB child thread `thr_4p3kiyhpia` (`gemini-4-hydrogen`), merged into `feat/adans-organizer-mvp`, and adjusted `traditional-java/config.ts` cover image path to `/images/cover-classic.svg` after Chromium visual verification at `390x844`. All Seam 2 contract tests and production builds pass.

## Scope
- `apps/invitations/src/templates/traditional-java/`:
  - `config.ts` (`slug: "traditional-java"`, `name: "Traditional Java"`, `category: "vintage"`, `tagline: "Kraton Sogan & Wayang Gunungan"`, `defaultPrice: 139000`, `defaultSections: DEFAULT_SECTIONS`, `dummyData` compatible with `@adans/shared`)
  - `ornaments.tsx` (`JavaneseGununganCrest`, `BatikKawungDivider` inline SVGs with `aria-hidden="true"`)
  - `index.tsx` (`TraditionalJavaTemplate` default + named export, `<AmbientParticles variant="vintage" />`, `overflow-x-clip` on `<motion.main>`, `<Section3DReveal>` wrapping sections, `!features.remove_watermark` footer guard, music toggle button)
  - `sections/{Cover,Quote,Couple,Events,Gallery,Gifts,Rsvp}.tsx` (Palette: `#D8CFC9` / `#EFE9E4` background, `#3B1F0D` Kraton Sogan brown, `#5A574E` body ink, `#C59B5F` brass gold; `.perspective-1200` + `<Tilt3DFrame>` on Cover Gebyok Arch, Couple cards, and Sogan Batik & Brass Gold 3D Digital Gift ATM card with `"Salin Rekening"` / `"Tersalin"`)
- `apps/invitations/src/templates/luxurious-javanese/`:
  - `config.ts` (`slug: "luxurious-javanese"`, `name: "Luxurious Javanese"`, `category: "vintage"`, `tagline: "Royal Champagne Gold & Kraton Porcelain"`, `defaultPrice: 159000`, `defaultSections: DEFAULT_SECTIONS`)
  - `ornaments.tsx` (`RoyalPendopoCrest`, `GoldenTruntumDivider` inline SVGs with `aria-hidden="true"`)
  - `index.tsx` (`LuxuriousJavaneseTemplate` default + named export, `<AmbientParticles variant="vintage" />`, `overflow-x-clip`, `<Section3DReveal>`, `!features.remove_watermark` guard, music toggle)
  - `sections/{Cover,Quote,Couple,Events,Gallery,Gifts,Rsvp}.tsx` (Palette: `#FAFEFF` / `#F0F6F7` porcelain ivory-mist, `#D8BB83` / `#9E7B3B` champagne gold, `#1E2A2F` deep kraton slate ink, `#5C6F75` mist body ink; `.perspective-1200` + `<Tilt3DFrame>` across Cover Royal Arch, Couple plaques, and Champagne Gold 3D Gift card)

## Verification
- `pnpm --filter @adans/invitations typecheck` passes cleanly.
- Zero structural emojis (`<= 0` emojis), full accessible labels matching Seam 2 probes (`The Wedding Of`, `Kepada Yth.`, `Buka Undangan`, `Mempelai Pria`, `Mempelai Wanita`, `Galeri Momen`, `Amplop Digital`, `Salin Rekening`/`Tersalin`, `Konfirmasi Kehadiran`, RSVP inputs/submit, `Dibuat dengan Adans Organizer`).
