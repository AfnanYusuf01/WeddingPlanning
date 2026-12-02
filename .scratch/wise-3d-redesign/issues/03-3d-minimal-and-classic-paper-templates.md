# 03: 3D Scroll Choreography, Ambient Particles, & 3D Metallic Gift Cards for modern-minimal & classic-paper

**What to build:** Complete the 3D immersive experience inside `modern-minimal` and `classic-paper` wedding `Template` modules (`apps/invitations/src/templates/modern-minimal/` and `apps/invitations/src/templates/classic-paper/`) by wiring `AmbientParticles`, wrapping body sections in `Section3DReveal`, adding `Tilt3DFrame` depth framing to couple portraits (`Couple.tsx`), and transforming Digital Gift accounts (`Gifts.tsx`) into 3D tactile ATM/metallic cards with holographic specular sheen while keeping mobile layouts (`390x844`) responsive with zero horizontal overflow.

**Blocked by:** 01: Wise.com Design System Foundation, 3D Motion Primitives, & 3D Landing Page

**Status:** ready-for-agent

- [ ] `apps/invitations/src/templates/modern-minimal/index.tsx`: render `<AmbientParticles variant="minimal" />`, add `overflow-x-clip` to `<motion.main>`, and wrap content sections (`QuoteSection`, `CoupleSection`, `EventsSection`, `GallerySection`, `GiftsSection`, `RsvpSection`) in `<Section3DReveal>`.
- [ ] `apps/invitations/src/templates/modern-minimal/sections/Couple.tsx`: wrap couple cards/photos in subtle `<Tilt3DFrame intensity={6}>` while keeping existing text/names unchanged.
- [ ] `apps/invitations/src/templates/modern-minimal/sections/Gifts.tsx`: restyle each bank account inside `<Tilt3DFrame intensity={10}>` as a **3D Monochrome Platinum Card** (decorative chip SVG, hairline shimmer, elevated account number & copy button `"Salin Rekening"` / `"Tersalin"`).
- [ ] `apps/invitations/src/templates/classic-paper/index.tsx`: render `<AmbientParticles variant="vintage" />`, add `overflow-x-clip` to `<motion.main>`, and wrap content sections in `<Section3DReveal>`.
- [ ] `apps/invitations/src/templates/classic-paper/sections/Couple.tsx`: wrap couple cards/photos in `<Tilt3DFrame intensity={6}>`.
- [ ] `apps/invitations/src/templates/classic-paper/sections/Gifts.tsx`: restyle each bank account inside `<Tilt3DFrame intensity={10}>` as a **3D Antique Gold Embossed Card** with parchment trim, keeping `"Salin Rekening"` / `"Tersalin"` accessible labels intact.
- [ ] Do not alter `SectionConfig` conditional gating, `Watermark` footer logic, or structural emoji rules (`<= 0` emojis).
- [ ] Verification: `pnpm --filter @adans/invitations typecheck && pnpm --filter @adans/invitations test` passes cleanly.
