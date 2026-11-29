# 06: Checkout, Add-on Upsell, & Idempotent Midtrans Fulfillment

**What to build:** Implement end-to-end monetization via Midtrans Snap and idempotent webhook settlement: seeding all MVP `Add-on` offerings, checking `Subdomain` availability at checkout, bundling optional `Add-on` upgrades during initial activation or later via the in-dashboard Add-on Store, atomically claiming the `Subdomain` and activating the `Invitation` for one year upon payment, locking `Template` switching once `active`, applying `Watermark` removal and `+1 year` validity extensions, and unlocking `Terima Beres` WhatsApp handoff.

**Blocked by:** 04: Auth & Draft-First Multi-Invitation Editor

**Status:** ready-for-agent

- [ ] Product catalog seeds include active records for `wedding-budget-planner` (`digital_product`), `remove_watermark` (`feature_upgrade`), `extend_1_year` (`feature_upgrade`), `jasa-terima-beres` (`service`), and a starter `bundle`.
- [ ] Checkout validates the target `draft` `Invitation` and debounced real-time `Subdomain` availability (enforcing at least 3 valid characters, rejecting reserved words `www`, `admin`, `api`, `app`, `preview`, `dev`, `mail`, and rejecting already-claimed active `Subdomain` names), dynamically recalculates totals when `Add-on` checkboxes change, creates a `pending` order with `order_items` snapshots and `checkout_context`, and opens Midtrans Snap.
- [ ] Midtrans webhook endpoint verifies SHA-512 cryptographic signatures and executes `settlement` / `capture` fulfillment idempotently by `midtrans_order_id`, guaranteeing duplicate webhook deliveries never duplicate `Entitlement` rows or double-extend `expires_at`.
- [ ] Confirmed settlement of an activation order transitions the target `Invitation` to `active`, sets `expires_at` to one year from payment, atomically binds the claimed `Subdomain` (returning a clean conflict recovery flow if a concurrent paid order claimed the same `Subdomain` first), and locks `Template` switching on that `Invitation`.
- [ ] Fulfilled `Add-on` items grant active `Entitlement` records: `remove_watermark` sets `remove_watermark = true` on the target `Invitation`, `extend_1_year` adds one year to the target `Invitation` `expires_at`, and `jasa-terima-beres` surfaces an active `Entitlement` status with a direct WhatsApp handoff button to send setup details to Admin.
- [ ] Authenticated couples can purchase additional `Add-on` items after initial activation from the dashboard's My Products & Add-on Store view.
- [ ] Seam 1 integration tests verify Snap order creation, invalid signature rejection, idempotent webhook replay safety, atomic `Subdomain` claim and conflict handling, `Template` locking after activation, `Watermark` removal flag mutation, and `+1 year` validity stacking.
