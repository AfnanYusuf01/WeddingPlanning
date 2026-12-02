# 01: Wise.com Design System Foundation, 3D Motion Primitives, & 3D Landing Page

**What to build:** Establish the Wise.com design tokens (`#9FE870`, `#163300`, `#0E0F0C`, `#E8EBE6`), `Syne` display typography, reusable Framer Motion 3D primitives (`WiseTilt3DCard`, `WiseScrollReveal`, `WiseGlobe3DBadge` on `apps/platform` and `AmbientParticles`, `Tilt3DFrame`, `Section3DReveal` on `apps/invitations`), overhaul the entire `Core Platform` Landing Page, UI primitives (`Button`, `Badge`, `Card`, `Input`, `Tabs`, `Switch`, `Dialog`), `DashboardShell`, `LoginForm`, and upgrade the `Cover` sections of all three `Template` designs (`modern-minimal`, `classic-paper`, `floral-garden`) to true 3D ceremonies.

**Blocked by:** None

**Status:** resolved

- [x] `MASTER.md` and `ADR-0005` document the Wise.com design system and adaptive CSS 3D architecture.
- [x] `apps/platform` tokens, `layout.tsx`, `ui/*` primitives, `DashboardShell`, `LoginForm`, and all landing sections use `#9FE870` / `#163300` / `#0E0F0C` / `#E8EBE6` tokens, Framer Motion spring transitions, and interactive 3D showcases (Hero 3D card + 3D globe + Deep Forest 3D Coverflow carousel + 3D catalog cards).
- [x] `apps/invitations/src/lib/motion-3d.tsx` and 3D `Cover.tsx` implementations work responsively across desktop and mobile without breaking existing tests.

## Comments

- Implemented on integration branch `feat/adans-organizer-mvp` and verified across `@adans/platform` (8 files, 25 tests) and `@adans/invitations` (4 files, 34 tests) typecheck + Vitest suites prior to delegating Tickets 02–04.
