# 05: Wildcard Subdomain Live Hosting, Guest WhatsApp Sharing, & Open RSVP

**What to build:** Deliver the complete live `Invitation` hosting and `Guest` engagement loop: wildcard `Subdomain` resolution on `Invitation Engine` (including custom 404 and expired screens), single and bulk `Guest` management with personalized `?to=` URLs and 1-click `wa.me` sharing, non-blocking atomic visit analytics, and open public `RSVP` submission with couple spam moderation.

**Blocked by:** 04: Auth & Draft-First Multi-Invitation Editor

**Status:** resolved

- [x] Wildcard host resolution on `Invitation Engine` resolves active `Invitation` records case-insensitively by `Subdomain`, serves a dedicated 404 screen for unknown or `draft` `Subdomain` requests, and serves a dedicated expiration notice when status is `expired` or `expires_at` is in the past.
- [x] Dashboard `Guest` manager supports adding invitees individually or via multi-line bulk import, generating unique URL-safe `slug_name` identifiers per `Invitation` and personalized `https://<subdomain>.<domain>/?to=<slug_name>` share links.
- [x] Couples can edit a WhatsApp message template supporting `{nama_tamu}` and `{link_undangan}` placeholders and launch a pre-filled 1-click `wa.me` link per `Guest`.
- [x] Viewing an active `Invitation` dispatches a non-blocking visit tracking request that records raw entries in `visit_logs` and atomically increments `visit_count` and `last_visited_at` when `?to=` matches a registered `Guest`; the dashboard reports total visits, unique `Guest` opens, open rate percentage, and per-`Guest` open status.
- [x] Public `RSVP` submission accepts responses from any visitor on an active `Invitation` (pre-filling `Guest` name when arriving via `?to=` and allowing free-text name entry otherwise, validating `hadir`, `tidak_hadir`, or `ragu`, pax `0–20`, and message length with lightweight rate limiting).
- [x] Public `Invitation` views render only visible (`is_hidden = false`) `RSVP` greetings, while the couple's dashboard displays attendance and total pax summaries plus hide/unhide spam moderation controls.
- [x] Seam 1 and Seam 2 tests verify active/expired/404 `Subdomain` resolution, bulk `Guest` slug generation, `wa.me` message interpolation, atomic visit count updates, open `RSVP` validation, and `is_hidden` moderation filtering.

## Comments

- Implemented on `ticket/05-subdomain-guests-rsvp` (`5b566b1`) and merged into `feat/adans-organizer-mvp` at `7230202`.
- Verified via Seam 1 `@adans/core` tests (`tests/guests-rsvp.test.ts`), Seam 2 `@adans/invitations` tests (`tests/subdomain-and-rsvp.test.tsx`), and `@adans/platform` dashboard tests (`tests/guests-rsvp-dashboard.test.tsx`).
