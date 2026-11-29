# 07: Persistent Wedding Budget Planner Add-on

**What to build:** Deliver the interactive Wedding Budget Planner inside the user dashboard, gated by an active `wedding-budget-planner` `Entitlement`, backed by persistent per-user `Budget Item` storage across devices, real-time category and payment-status summaries, CSV export, and optional external Google Sheets/Notion link support.

**Blocked by:** 06: Checkout, Add-on Upsell, & Idempotent Midtrans Fulfillment

**Status:** resolved

- [x] Accessing the Wedding Budget Planner route checks for an active `wedding-budget-planner` `Entitlement` and shows an upsell prompt directing non-entitled users to unlock the `Add-on`, while entitled users open the planner workspace immediately.
- [x] Persistent `Budget Item` storage enforces Row-Level Security so users only read and modify their own `Budget Item` rows across mobile and desktop sessions.
- [x] Entitled users can add, edit, and delete `Budget Item` rows across default wedding categories (Venue, Catering, Decoration, Attire/MUA, Documentation, Souvenir) or custom categories, recording item name, estimated cost, actual cost, and payment status (`Belum`, `DP`, or `Lunas`).
- [x] Summary header calculates total estimated budget, total actual spend, remaining variance, and totals grouped by payment status in real time as `Budget Item` rows change.
- [x] Users can export their `Budget Item` rows as a properly escaped CSV download, and when an admin configures an external `delivery_url` on the product metadata, a companion button opens that Google Sheets or Notion template alongside the web planner.
- [x] Seam 1 tests verify `Entitlement` access control, per-user RLS isolation, `Budget Item` CRUD and summary math, and CSV export formatting.

## Comments

- Implemented on `ticket/07-budget-planner` (`0d661fb`) and merged into `feat/adans-organizer-mvp` at `2a4d455`.
- Verified across `@adans/core` (`tests/budget.test.ts`) and `@adans/platform` (`tests/budget-planner.test.tsx`).
