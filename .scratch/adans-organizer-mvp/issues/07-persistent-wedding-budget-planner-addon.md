# 07: Persistent Wedding Budget Planner Add-on

**What to build:** Deliver the interactive Wedding Budget Planner inside the user dashboard, gated by an active `wedding-budget-planner` `Entitlement`, backed by persistent per-user `Budget Item` storage across devices, real-time category and payment-status summaries, CSV export, and optional external Google Sheets/Notion link support.

**Blocked by:** 06: Checkout, Add-on Upsell, & Idempotent Midtrans Fulfillment

**Status:** ready-for-agent

- [ ] Accessing the Wedding Budget Planner route checks for an active `wedding-budget-planner` `Entitlement` and shows an upsell prompt directing non-entitled users to unlock the `Add-on`, while entitled users open the planner workspace immediately.
- [ ] Persistent `Budget Item` storage enforces Row-Level Security so users only read and modify their own `Budget Item` rows across mobile and desktop sessions.
- [ ] Entitled users can add, edit, and delete `Budget Item` rows across default wedding categories (Venue, Catering, Decoration, Attire/MUA, Documentation, Souvenir) or custom categories, recording item name, estimated cost, actual cost, and payment status (`Belum`, `DP`, or `Lunas`).
- [ ] Summary header calculates total estimated budget, total actual spend, remaining variance, and totals grouped by payment status in real time as `Budget Item` rows change.
- [ ] Users can export their `Budget Item` rows as a properly escaped CSV download, and when an admin configures an external `delivery_url` on the product metadata, a companion button opens that Google Sheets or Notion template alongside the web planner.
- [ ] Seam 1 tests verify `Entitlement` access control, per-user RLS isolation, `Budget Item` CRUD and summary math, and CSV export formatting.
