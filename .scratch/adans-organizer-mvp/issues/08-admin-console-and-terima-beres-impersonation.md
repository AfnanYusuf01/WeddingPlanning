# 08: Admin Console, Private Template Assignment, & Terima Beres Impersonation

**What to build:** Deliver the role-protected Administrator Console enabling staff to monitor platform revenue and orders, manage universal catalog offerings (including private `Template` visibility and client-specific private `Template` assignment), and impersonate-edit customer `Invitation` content and section toggles to fulfill `Terima Beres` assisted setup orders.

**Blocked by:** 06: Checkout, Add-on Upsell, & Idempotent Midtrans Fulfillment

**Status:** resolved

- [x] Role middleware and server actions restrict all admin routes and mutations strictly to users with `role = 'admin'`, rejecting standard couples and anonymous requests.
- [x] Admin monitoring overview displays total revenue across `paid` orders, active user count, active `Invitation` count, and a live table of recent orders.
- [x] Transaction management table lists all orders and `order_items` snapshots with status filtering and checkout metadata (`Subdomain` and target `Invitation`).
- [x] Unified catalog manager supports creating and updating `Template`, digital product, feature upgrade, service, and bundle products—including price, thumbnail, metadata, `is_active`, `is_public` toggles, and assigning a private `Template` (`is_public = false`) to a specific customer account so only that client can preview or select it.
- [x] Customer & `Invitation` management view includes an *Impersonate Edit* ("Bantu Edit Undangan") workspace allowing an admin to modify any client's `Invitation` structured content and `SectionConfig` toggles (even while `active`) to fulfill `Terima Beres` orders.
- [x] Seam 1 tests verify non-admin access rejection, paid revenue aggregation, private `Template` visibility isolation and client assignment, and admin impersonate editing on customer `Invitation` records.

## Comments

- Implemented on `ticket/08-admin-console` (`dbcd1c6`), merged into `feat/adans-organizer-mvp` at `684eebd`, and updated in `d4ec971` to expose `thumbnailUrl` input and accessible checkbox focus styling in `AdminConsoleView` alongside full `thumbnailUrl`/`metadata` persistence in `/api/admin/products`. Note: UI metadata editing currently surfaces `delivery_url`, while arbitrary metadata keys are supported via the REST API.
- Verified across `@adans/core` (`tests/admin.test.ts`) and `@adans/platform` (`tests/admin-console.test.tsx`).
