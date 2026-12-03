# 04: 3D Botanical Choreography & Emerald Gift Cards for floral-garden + Seam 2 3D Contract Tests

**What to build:** Complete the 3D immersive botanical experience inside `floral-garden` (`apps/invitations/src/templates/floral-garden/`) using `AmbientParticles variant="botanical"`, `Section3DReveal`, and `Tilt3DFrame` for Couple portrait cards and **3D Emerald & Pearl Digital Gift Cards**, plus expand Seam 2 automated tests (`apps/invitations/tests/all-templates.test.tsx`) to verify 3D perspective/preserve-3d markup and interactive cover/gift behavior across all three MVP `Template` implementations.

**Blocked by:** 01: Wise.com Design System Foundation, 3D Motion Primitives, & 3D Landing Page

**Status:** resolved

- [x] `apps/invitations/src/templates/floral-garden/index.tsx`: render `<AmbientParticles variant="botanical" />`, add `overflow-x-clip` to `<motion.main>`, and wrap content sections (`QuoteSection`, `CoupleSection`, `EventsSection`, `GallerySection`, `GiftsSection`, `RsvpSection`) in `<Section3DReveal>`.
- [x] `apps/invitations/src/templates/floral-garden/sections/Couple.tsx`: wrap groom and bride frames in `<Tilt3DFrame intensity={6} sheenColor="rgba(45,90,71,0.2)">` while preserving all accessible text/headings (`Mempelai Pria`, `Mempelai Wanita`).
- [x] `apps/invitations/src/templates/floral-garden/sections/Gifts.tsx`: transform each gift account card inside `<Tilt3DFrame intensity={10} sheenColor="rgba(212,175,55,0.22)">` into a **3D Botanical Emerald & Pearl Card** preserving `"Salin Rekening"` / `"Tersalin"` copy interaction.
- [x] `apps/invitations/tests/all-templates.test.tsx`: add automated Seam 2 tests asserting `.perspective-1200` / `.preserve-3d` 3D stage containers render across all templates and remain free of structural emojis.
- [x] Verification: `pnpm --filter @adans/invitations typecheck && pnpm --filter @adans/invitations test` passes cleanly.

## Comments

- Implemented by BB child thread `thr_ayy72yhs27` (`gemini-4-hydrogen`, commit `0fd7ac0`) and merged into `feat/adans-organizer-mvp`.
