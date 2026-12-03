# 02: Wise.com UI & Framer Motion Overhaul for Dashboard, Checkout, Budget Planner, & Admin Console

**What to build:** Complete the 100% Wise.com design and Framer Motion visual alignment across all authenticated `Core Platform` views (`apps/platform/src/components/dashboard/*`, `apps/platform/src/components/checkout/checkout-view.tsx`, `apps/platform/src/components/admin/*`) so every workspace screen matches `MASTER.md` (`#9FE870` Bright Lime, `#163300` Deep Forest Green, `#0E0F0C` Ink, `#F2F5F0`/`#E8EBE6` Sage Mist, `font-display`, and `WiseScrollReveal`/`WiseTilt3DCard` highlights) with full mobile responsiveness and zero test regressions.

**Blocked by:** 01: Wise.com Design System Foundation, 3D Motion Primitives, & 3D Landing Page

**Status:** resolved

- [x] Replace legacy blush/rose/cream hex colors (`#BE185D`, `#FCF9F5`, `#F4EDE4`, `#E7DFD5`, `#FDF2F6`, `#FAF6F0`, `#1C1917`, `#57534E`) with Wise tokens (`#9FE870`, `#163300`, `#0E0F0C`, `#3B4238`, `#F2F5F0`, `#E8EBE6`, `#EDFCE4`) across:
  - `apps/platform/src/components/dashboard/invitation-list-view.tsx`
  - `apps/platform/src/components/dashboard/invitation-editor.tsx` (plus all sub-components under `apps/platform/src/components/dashboard/editor/*.tsx`)
  - `apps/platform/src/components/dashboard/guests-rsvp-view.tsx`
  - `apps/platform/src/components/dashboard/addons-store-view.tsx`
  - `apps/platform/src/components/dashboard/budget-planner-view.tsx`
  - `apps/platform/src/components/checkout/checkout-view.tsx`
  - `apps/platform/src/components/admin/admin-console-view.tsx`
  - `apps/platform/src/components/admin/admin-impersonate-editor.tsx`
- [x] Enhance key KPI summary panels, checkout total summary cards, and invitation preview cards with Wise `WiseScrollReveal` / `WiseTilt3DCard` motion while ensuring full JSDOM Vitest compatibility (`IntersectionObserver` safe) and `overflow-x-auto`/`overflow-x-clip` mobile safety.
- [x] Preserve all existing text labels, accessible roles (`tab`, `switch`, `dialog`, `cell`, `button`), and `data-*` attributes so all `@adans/platform` tests pass.
- [x] Verification: `pnpm --filter @adans/platform typecheck && pnpm --filter @adans/platform test` passes cleanly.

## Comments

- Started in BB child thread `thr_85f2fvgyaq` (`gemini-4-neon`) across dashboard, guest/RSVP, addons, budget planner, and checkout views; completed remaining admin console views and merged into `feat/adans-organizer-mvp` with all 8 test files (25 tests) passing in `@adans/platform`.
