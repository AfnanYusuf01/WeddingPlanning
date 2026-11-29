# 04: Auth & Draft-First Multi-Invitation Editor

**What to build:** Enable couples to sign in with Google or Email, create and manage multiple free `draft` `Invitation` records under one account, switch `Template` choices freely while in `draft`, edit structured ceremony content, toggle sections on or off, choose curated background music, upload up to 12 client-compressed gallery photos, and inspect an ownership-gated private draft preview without claiming a public `Subdomain`.

**Blocked by:** 01: Walking Skeleton — Monorepo, modern-minimal Template, & Public Preview

**Status:** resolved

- [x] Google OAuth and Email authentication synchronize user profiles and enforce Row-Level Security so authenticated couples can read and mutate only their own `Invitation` records.
- [x] User dashboard supports creating new `Invitation` entries in `draft` status without upfront payment or public `Subdomain` reservation, and displays an account list/switcher for managing multiple `Invitation` entries per user.
- [x] While an `Invitation` has `draft` status, the owner can freely switch its `Template` among active public `Template` offerings (plus any private `Template` explicitly assigned to their account) while preserving entered content.
- [x] Structured multi-tab editor validates and persists groom and bride details, quote, multiple events with venue addresses and map links, digital gift bank accounts, curated background audio track selection (including a no-music option), and individual `SectionConfig` on/off toggles while keeping `Template` typography and colors locked.
- [x] Gallery uploader compresses images in the browser prior to object storage upload and enforces a maximum of 12 gallery images per `Invitation`.
- [x] Owners can open a private draft preview displaying their live saved content and active `SectionConfig` while unauthenticated requests or other users are denied access and no public `Subdomain` is exposed.
- [x] Seam 1 and Seam 2 automated tests verify multi-`Invitation` draft creation, free `Template` switching in `draft`, 12-photo upload limit validation, section toggle persistence, and private draft preview authorization.

## Comments

- Implemented on `ticket/04-auth-draft-editor` (`f202145`), merged into `feat/adans-organizer-mvp` at `e1b9382`, and updated in `d4ec971` (`sanitizeHttpUrl` on `mapsUrl`, glossary terminology cleanup, mobile `/login` button icon & divider fix, and `aria-pressed` / focus rings).
- Note: Local Demo Auth (`/api/auth/demo`) is included strictly as a fallback when Supabase environment variables are absent.
