# 03: 3D Scroll Choreography, Ambient Particles, & 3D Metallic Gift Cards for modern-minimal & classic-paper

**What to build:** Complete the 3D immersive experience inside `modern-minimal` and `classic-paper` wedding `Template` modules (`apps/invitations/src/templates/modern-minimal/` and `apps/invitations/src/templates/classic-paper/`) by wiring `AmbientParticles`, wrapping body sections in `Section3DReveal`, adding `Tilt3DFrame` depth framing to couple portraits (`Couple.tsx`), and transforming Digital Gift accounts (`Gifts.tsx`) into 3D tactile ATM/metallic cards with holographic specular sheen while keeping mobile layouts (`390x844`) responsive with zero horizontal overflow.

**Blocked by:** 01: Wise.com Design System Foundation, 3D Motion Primitives, & 3D Landing Page

**Status:** resolved

- [x] `apps/invitations/src/templates/modern-minimal/index.tsx`: render `<AmbientParticles variant="minimal" />`, add `overflow-x-clip` to `<motion.main>`, and wrap content sections (`QuoteSection`, `CoupleSection`, `EventsSection`, `GallerySection`, `GiftsSection`, `RsvpSection`) in `<Section3DReveal>`.
- [x] `apps/invitations/src/templates/modern-minimal/sections/Couple.tsx`: wrap couple cards/photos in subtle `<Tilt3DFrame intensity={6}>` while keeping existing text/names unchanged.
- [x] `apps/invitations/src/templates/modern-minimal/sections/Gifts.tsx`: restyle each bank account inside `<Tilt3DFrame intensity={10}>` as a **3D Monochrome Platinum Card** (decorative chip SVG, hairline shimmer, elevated account number & copy button `"Salin Rekening"` / `"Tersalin"`).
- [x] `apps/invitations/src/templates/classic-paper/index.tsx`: render `<AmbientParticles variant="vintage" />`, add `overflow-x-clip` to `<motion.main>`, and wrap content sections in `<Section3DReveal>`.
- [x] `apps/invitations/src/templates/classic-paper/sections/Couple.tsx`: wrap couple cards/photos in `<Tilt3DFrame intensity={6}>`.
- [x] `apps/invitations/src/templates/classic-paper/sections/Gifts.tsx`: restyle each bank account inside `<Tilt3DFrame intensity={10}>` as a **3D Antique Gold Embossed Card** with parchment trim, keeping `"Salin Rekening"` / `"Tersalin"` accessible labels intact.
- [x] Do not alter `SectionConfig` conditional gating, `Watermark` footer logic, or structural emoji rules (`<= 0` emojis).
- [x] Verification: `pnpm --filter @adans/invitations typecheck && pnpm --filter @adans/invitations test` passes cleanly.

## Comments

- Implemented by BB child thread `thr_awrz6p5tue` (`gemini-4-hydrogen`, commit `5936fa4`) and merged into `feat/adans-organizer-mvp`. All Seam 2 template tests pass.
