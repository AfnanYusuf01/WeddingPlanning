# Spec: Wise.com 100% Design & Animation Overhaul + 3D Interactive Templates

## Overview

Rebuild **Core Platform** (`apps/platform`) to mirror the visual system, layout rhythm, typography, color contrast, and motion grammar of **Wise.com (`wise.design`)**, while enhancing all three curated wedding `Template` designs (`modern-minimal`, `classic-paper`, `floral-garden`) inside **Invitation Engine** (`apps/invitations`) with mobile-responsive **CSS 3D (`perspective: 1200px`, `preserve-3d`, `rotateX/Y`, `translateZ`) + Framer Motion Spring Physics**.

## Reference Authorities

- **Domain Vocabulary**: `GLOSSARY.md` (`Invitation`, `Template`, `Subdomain`, `Add-on`, `Entitlement`, `Terima Beres`, `Watermark`, `Budget Item`, `Guest`, `RSVP`)
- **Design System**: `design-system/adans-organizer/MASTER.md`
- **Architecture Decision**: `docs/adr/0005-wise-design-system-and-adaptive-3d-choreography.md`

## Core Requirements

1. **Wise.com Visual Identity across `Core Platform` (`apps/platform`)**:
   - Signature **Bright Lime Green (`#9FE870`)**, **Deep Forest Green (`#163300`)**, **Forest Near-Black (`#0E0F0C`)**, **Sage Mist (`#E8EBE6` / `#F2F5F0`)**, and **Clean White (`#FFFFFF`)**.
   - Condensed ultra-bold display headings (`Syne` + `Plus Jakarta Sans`, `--font-display`, tight tracking `-0.04em`, line-height `0.88`–`0.94`) paired with tabular numerals on IDR prices and metrics.
   - Pill-shaped controls with spring hover scale (`scale(1.03)`/`scale(1.05)`) and accessible `:focus-visible` outlines (`#163300` / `#9FE870`).
   - Inline Hero calculator card with debounced `Subdomain` checker, fee-timeline divider rail, 3D orbital sharing globe (`WiseGlobe3DBadge`), interactive Deep Forest Green (`#163300`) 3D Coverflow Invitation Stage (`TemplateSpotlight`), 3D depth-pop catalog cards (`TemplateCatalog`), Wise Sage Mist interactive tour (`DashboardTour`), Wise fee-timeline pricing calculator (`PricingCalculator`), FAQ accordion, Wise UI primitives (`Button`, `Badge`, `Card`, `Input`, `Tabs`, `Switch`, `Dialog`), and consistent Wise styling across Login, Dashboard, Checkout, Budget Planner, and Admin Console.

2. **Adaptive 3D Invitation Experience across `Invitation Engine` (`apps/invitations`)**:
   - Preserve distinct wedding art directions for `modern-minimal`, `classic-paper`, and `floral-garden`.
   - Desktop: mouse-tracked spring `rotateX`/`rotateY` tilt and specular sheen (`Tilt3DFrame`).
   - Mobile (`375px`–`430px`): automatic gentle 3D ambient floating oscillation, interactive 3D cover opening ceremonies (`classic-paper` hinged 3D wax-seal envelope flap `rotateX(-168deg)`, `modern-minimal` architectural 3D monolith, `floral-garden` 3D layered botanical arch), floating `AmbientParticles` (`minimal`, `vintage`, `botanical`), `Section3DReveal` scroll entrances, and 3D Digital Gift ATM/metallic cards (`Gifts.tsx`).
   - Zero horizontal overflow (`overflow-x-clip`) on mobile viewports, `useReducedMotion()` compliance, and `"IntersectionObserver" in window` guard for JSDOM Vitest compatibility.

## Tickets

1. `01-wise-foundation-and-3d-landing.md` — Wise foundation tokens, 3D primitives, Wise landing page showcase, and 3D invitation covers.
2. `02-wise-dashboard-checkout-and-admin-ui.md` — Wise UI + motion overhaul for User Dashboard, Checkout, Budget Planner, and Admin Console.
3. `03-3d-minimal-and-classic-paper-templates.md` — Full 3D scroll choreography, ambient particles, and 3D metallic gift/couple frames for `modern-minimal` and `classic-paper`.
4. `04-3d-floral-garden-and-seam2-tests.md` — Full 3D botanical choreography & Emerald gift/couple frames for `floral-garden`, plus Seam 2 3D contract tests.
5. `05-javanese-heritage-templates.md` — New `traditional-java` (Kraton Sogan & Wayang Gunungan) and `luxurious-javanese` (Royal Champagne Gold & Porcelain) 3D wedding `Template` modules modeled after `our-wedding.link`.
6. `06-seri-kesuma-and-romantic-gothic-templates.md` — New `seri-kesuma` (Nusantara Terracotta & Songket) and `romantic-gothic` (Nocturnal Velvet & Crimson Cathedral) 3D wedding `Template` modules modeled after `our-wedding.link`.
7. `07-lovelisse-template-and-catalog-sync.md` — New `lovelisse` (Reyhan & Rahayu Romantic Pearl Edition) 3D wedding `Template` module modeled after `lovelisse.unweb.id/reyhan-rahayu/`, plus full registry, catalog seed, thumbnail SVG, landing showcase visuals, and Seam 2 tests sync for all 8 templates.

## Completion Summary

- All 7 tickets (`01` through `07`) resolved and verified on branch `feat/adans-organizer-mvp`.
- `pnpm turbo run build --force && pnpm turbo run typecheck test --force`: 5/5 builds, 5/5 typechecks, 20 test files / 126 tests passed.
- Headless Chromium visual verification (`1440x900` desktop & `390x844` mobile) confirmed Wise.com layout fidelity, zero horizontal overflow after hero grid/font adjustments, valid cover artwork, and `page_errors=0`.
