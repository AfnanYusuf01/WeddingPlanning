# 06: Seri Kesuma & Romantic Gothic 3D Wedding Templates (`seri-kesuma` & `romantic-gothic`)

**What to build:** Add two distinctive wedding `Template` modules under `apps/invitations/src/templates/` modeled after `https://our-wedding.link/design/seri-kesuma` and `https://our-wedding.link/design/romantic-gothic`, complete with custom vector filigree ornaments, interactive 3D cover/couple/gift stages, `AmbientParticles`, `Section3DReveal`, and 100% mobile responsiveness (`390x844`, `overflow-x-clip`).

**Status:** resolved

## Comments

- Implemented by BB child thread `thr_hygpb49t7h` (`gemini-4-neon`, commit `2a7708a`), merged into `feat/adans-organizer-mvp`, and verified in headless Chromium at `390x844` with zero page errors and all Seam 2 contract tests passing.

## Scope
- `apps/invitations/src/templates/seri-kesuma/`:
  - `config.ts` (`slug: "seri-kesuma"`, `name: "Seri Kesuma"`, `category: "vintage"`, `tagline: "Nusantara Terracotta & Songket Emas"`, `defaultPrice: 149000`, `defaultSections: DEFAULT_SECTIONS`)
  - `ornaments.tsx` (`KesumaBloomCrest`, `SongketFiligreeDivider` inline SVGs with `aria-hidden="true"`)
  - `index.tsx` (`SeriKesumaTemplate` default + named export, `<AmbientParticles variant="vintage" />`, `overflow-x-clip` on `<motion.main>`, `<Section3DReveal>` wrapping sections, `!features.remove_watermark` footer guard, music toggle button)
  - `sections/{Cover,Quote,Couple,Events,Gallery,Gifts,Rsvp}.tsx` (Palette: `#FAF3EE` / `#F2E5DC` warm songket ivory, `#A05A4F` terracotta rosewood, `#4A221D` deep mahogany ink, `#D4AF37` songket gold; `.perspective-1200` + `<Tilt3DFrame>` on Cover Songket Frame, Couple cards, and Terracotta & Songket Gold 3D Digital Gift card with `"Salin Rekening"` / `"Tersalin"`)
- `apps/invitations/src/templates/romantic-gothic/`:
  - `config.ts` (`slug: "romantic-gothic"`, `name: "Romantic Gothic"`, `category: "minimalist"`, `tagline: "Nocturnal Velvet & Crimson Cathedral"`, `defaultPrice: 149000`, `defaultSections: DEFAULT_SECTIONS`)
  - `ornaments.tsx` (`GothicCathedralArchCrest`, `CrimsonRoseDivider` inline SVGs with `aria-hidden="true"`)
  - `index.tsx` (`RomanticGothicTemplate` default + named export, `<AmbientParticles variant="minimal" />`, `overflow-x-clip` on `<motion.main>`, `<Section3DReveal>`, `!features.remove_watermark` guard, music toggle)
  - `sections/{Cover,Quote,Couple,Events,Gallery,Gifts,Rsvp}.tsx` (Palette: `#141115` / `#1D181F` nocturnal velvet, `#A05A4F` / `#8B2635` crimson rosewood, `#F4ECEB` moonlight alabaster text, `#C4B2B0` muted rose-silver secondary ink; `.perspective-1200` + `<Tilt3DFrame>` on Cover Cathedral Arch, Couple plaques, and Obsidian Crimson 3D Gift card)

## Verification
- `pnpm --filter @adans/invitations typecheck` passes cleanly.
- Zero structural emojis (`<= 0` emojis), full accessible labels matching Seam 2 probes (`The Wedding Of`, `Kepada Yth.`, `Buka Undangan`, `Mempelai Pria`, `Mempelai Wanita`, `Galeri Momen`, `Amplop Digital`, `Salin Rekening`/`Tersalin`, `Konfirmasi Kehadiran`, RSVP inputs/submit, `Dibuat dengan Adans Organizer`).
