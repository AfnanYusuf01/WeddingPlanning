# Adans Organizer — Digital Wedding Invitation & Add-on Ecosystem MVP

Status: ready-for-agent

## Problem Statement

Couples in Indonesia choosing digital wedding communication face two flawed options: manual WhatsApp-agency ordering—where catalogs are scattered, revisions depend on waiting hours for administrator chat replies, and order tracking is opaque—or rigid tiered SaaS builders that impose artificial photo and guest quotas, overwhelm couples with freeform drag-and-drop layout controls, or demand upfront payment before couples can preview their own names and photographs inside a design. At the same time, tracking wedding expenses and guest attendance remains fragmented across separate spreadsheets and chat threads.

## Solution

**Adans Organizer** is a draft-first digital wedding `Invitation` and modular `Add-on` micro-SaaS platform. Prospective couples visit a warm editorial landing showcase highlighting three equal ecosystem pillars—wildcard `Subdomain` `Invitation` hosting, an interactive Wedding Budget Planner, and WhatsApp `Guest` distribution with visit analytics—inspect live mobile and desktop `Template` previews, and sign in to create one or more free `draft` `Invitation` entries under a single account.

Within the structured dashboard editor, couples enter couple details, quotes, event schedules, map links, digital gift accounts, up to 12 client-compressed gallery photos, and a curated background audio track, toggle individual sections on or off without disturbing locked `Template` typography or layout, switch `Template` selections freely while in `draft`, and inspect a private preview without claiming a public `Subdomain`. When ready to publish, couples check real-time `Subdomain` availability, optionally select modular `Add-on` products (`Wedding Budget Planner`, `Watermark` removal, `+1 year` validity extension, `Terima Beres`, or a starter bundle), and pay via Midtrans Snap. Confirmed settlement atomically binds the chosen `Subdomain`, activates the `Invitation` for one year, unlocks purchased `Entitlement` records, and enables `Guest` list management, 1-click `wa.me` sharing, open `RSVP` moderation, and persistent `Budget Item` tracking.

## User Stories

1. As a prospective couple, I want to switch between the three core ecosystem pillars in the landing hero, so that I immediately understand how Adans Organizer combines `Invitation` hosting, budget planning, and `Guest` analytics.
2. As a prospective couple, I want to test `Subdomain` availability in real time on the landing showcase, so that I can check whether our preferred couple handle is open and see reserved names rejected immediately.
3. As a prospective couple, I want to filter the public `Template` catalog by visual style, so that I can narrow down designs that match our wedding aesthetic.
4. As a prospective couple, I want to open a live interactive `Template` preview and switch between 390px mobile and desktop viewports, so that I can verify how the `Invitation` looks on guests' phones before signing up.
5. As a prospective couple, I want to try an interactive dashboard tour showcasing section toggles, `Guest` WhatsApp links, and `Budget Item` tracking on the landing page, so that I feel confident editing without technical skills.
6. As a prospective couple, I want to toggle `Add-on` checkboxes in a transparent pricing calculator, so that I know the exact checkout total before creating an account.
7. As a prospective couple, I want to read clear answers to common wedding questions in an FAQ accordion, so that doubts about validity duration, editing flexibility, and photo-less options are resolved.
8. As an authenticated user, I want to sign in with Google or Email, so that my `Invitation` drafts, orders, and `Entitlement` records stay tied to my account.
9. As an authenticated couple, I want to manage multiple `Invitation` entries from my dashboard, so that I can experiment with different `Template` drafts or manage separate ceremony sites under one login.
10. As an authenticated couple, I want to create a new `Invitation` in `draft` status without paying upfront, so that I can enter our real names, schedule, and photos before committing to purchase.
11. As an authenticated couple, I want to switch between public `Template` designs freely while my `Invitation` is still in `draft`, so that I can compare how our actual content looks across designs.
12. As an authenticated couple, I want a structured multi-tab editor for groom/bride details, quotes, events with map URLs, gallery photos, digital gift accounts, and music, so that I cannot accidentally break `Template` aesthetics.
13. As an authenticated couple, I want to toggle individual sections (`quote`, `couple`, `events`, `gallery`, `gifts`, `rsvp`) on or off, so that my `Invitation` only displays sections relevant to our ceremony.
14. As an authenticated couple, I want to upload up to 12 gallery photographs that are compressed in the browser before storage upload, so that our `Invitation` loads quickly on mobile networks.
15. As an authenticated couple, I want to pick a background song from a curated built-in audio list or choose no music, so that audio playback is reliable without uploading oversized files.
16. As an authenticated couple, I want to open a private draft preview URL using our real saved data without exposing a public `Subdomain`, so that we can review our `Invitation` privately prior to payment.
17. As an authenticated couple, I want reserved words and invalid `Subdomain` strings blocked during checkout validation, so that I cannot select system hostnames or malformed links.
18. As an authenticated couple, I want to add optional `Add-on` items (`Wedding Budget Planner`, `Watermark` removal, `+1 year` validity extension, `Terima Beres`, or bundle) at checkout, so that we can unlock everything in a single transaction.
19. As an authenticated couple, I want to pay via Midtrans Snap (QRIS, Virtual Account, or E-Wallet), so that payment triggers instant `Invitation` activation without waiting for manual admin confirmation.
20. As an authenticated couple, I want my chosen `Subdomain` claimed atomically and set active for one year upon confirmed payment, so that no one else can take our link and our `Invitation` goes live immediately.
21. As an authenticated couple, I want `Template` selection locked once an `Invitation` becomes `active`, so that post-purchase rendering stays deterministic unless upgraded or overridden by an administrator.
22. As an authenticated couple, I want to purchase additional `Add-on` items later from an in-dashboard store, so that I can remove the `Watermark`, extend validity by one year, or unlock the Wedding Budget Planner after initial activation.
23. As an authenticated couple, I want to add `Guest` entries one by one or via bulk line-by-line paste, so that preparing hundreds of invitees takes seconds.
24. As an authenticated couple, I want each `Guest` entry to generate a personalized URL with a URL-safe `?to=` parameter, so that every recipient sees their name on the `Invitation` cover.
25. As an authenticated couple, I want to customize a WhatsApp message template using `{nama_tamu}` and `{link_undangan}` variables and click a 1-click `wa.me` send action, so that I can share invitations directly from my WhatsApp without gateway fees.
26. As an authenticated couple, I want to view total visits, unique `Guest` opens, open percentage, and per-`Guest` last-visited status in my dashboard, so that I know who still needs a reminder.
27. As an authenticated couple, I want to see an aggregated `RSVP` breakdown (attending, unable to attend, unsure, and total pax) alongside submitted messages, so that I can plan catering headcounts accurately.
28. As an authenticated couple, I want to hide inappropriate or spam `RSVP` messages from public display, so that our public greeting wall stays clean.
29. As an authenticated couple, I want to create, update, and delete persistent `Budget Item` rows (category, item name, estimated cost, actual cost, and `Belum` / `DP` / `Lunas` status) inside the unlocked Wedding Budget Planner, so that my partner and I stay synced across phones and laptops.
30. As an authenticated couple, I want to export my `Budget Item` table to CSV or open an admin-configured external spreadsheet URL, so that I can share or archive financial summaries offline.
31. As an authenticated couple who purchased `Terima Beres`, I want an active `Entitlement` status and a direct WhatsApp handoff action to contact the admin team, so that I can hand over raw couple details and photos for assisted setup.
32. As an invited `Guest`, I want to open the couple's `Subdomain` URL on my phone and immediately see my name displayed on the cover when visiting via a personalized `?to=` link, so that the `Invitation` feels personal.
33. As an invited `Guest`, I want to play or pause background music, view countdowns and venue map directions, copy bank account numbers for digital gifts, and view only sections enabled by the couple, so that all ceremony information is effortless to access.
34. As an invited `Guest` or shared-link recipient, I want to submit an `RSVP` (name, attendance, pax count, and message) even if I opened the general `Invitation` link without `?to=`, so that extended family and colleagues can still confirm attendance.
35. As a visitor opening an unrecognized `Subdomain` or an `Invitation` past its validity window, I want to see a clear 404 screen or dedicated expiration notice, so that I am never shown broken layouts or stale error pages.
36. As a platform administrator, I want a protected admin console showing total paid revenue, active users, active `Invitation` count, and recent orders, so that I can monitor business health.
37. As a platform administrator, I want to inspect all orders and line-item snapshots, so that I can verify payments and troubleshoot customer transactions.
38. As a platform administrator, I want to manage universal catalog products—including toggling public vs private visibility and assigning a private `Template` directly to a specific client account—so that custom-commission weddings stay isolated from the public catalog.
39. As a platform administrator, I want to impersonate-edit a customer's `Invitation` content and active section toggles from the admin console, so that I can fulfill `Terima Beres` orders smoothly.
40. As a `Template` developer, I want a standardized template-authoring skill and local dummy-data preview mode, so that adding new code-split `Template` designs automatically integrates with the shared data contract, dynamic registry, and catalog seed.

## Implementation Decisions

- **Decoupled Two-Application Monorepo Architecture (ADR-0003)**: Split the codebase into two separate Next.js App Router applications inside a Turborepo pnpm monorepo deployed to Vercel behind Cloudflare DNS, alongside shared contract and database packages. The Core Platform application runs on the apex domain and serves the landing page, authentication, checkout, user dashboard, and admin console; the Invitation Engine application runs on wildcard subdomains (`*.domain`) and serves live `Invitation` rendering, public catalog previews, private draft previews, visit logging, and public `RSVP` submission. Cross-origin iframe embedding between the platform live preview modal and the invitation engine preview endpoint is permitted explicitly via Content Security Policy `frame-ancestors` headers.
- **Draft-First Lifecycle & Anti-Squatting Subdomain Claim (ADR-0001)**: Authenticated couples can create multiple `Invitation` records in `draft` status per account, edit structured content, toggle sections, switch `Template` designs freely, and view a private draft preview gated by ownership/token without assigning a `Subdomain`. Public `Subdomain` strings must be at least 3 lowercase alphanumeric/hyphen characters, must exclude reserved words (`www`, `admin`, `api`, `app`, `preview`, `dev`, `mail`), and are only reserved permanently when Midtrans settlement confirms payment. Real-time availability checks run debounced at checkout, and webhook fulfillment handles concurrent `Subdomain` claim races gracefully.
- **Modular Per-Template & Add-on Monetization (ADR-0002)**: All offerings live in a single universal `products` catalog classified by `type` (`template`, `digital_product`, `feature_upgrade`, `service`, `bundle`), `is_public`, `is_active`, and flexible JSON metadata. Couples switch `Template` choices without restriction in `draft`, after which settlement locks `template_slug` and `product_id` on the `active` `Invitation`. MVP seeds register three mobile-first 9:16 `Template` products (`modern-minimal`, `classic-paper`, `floral-garden`) plus five core `Add-on` products (`wedding-budget-planner`, `remove_watermark`, `extend_1_year`, `jasa-terima-beres`, and a starter bundle).
- **Ten-Table Modular Relational Schema & Row-Level Security (ADR-0004)**: Persist data in PostgreSQL (Supabase) across four logical domains protected by Row-Level Security policies for standard users, admins (`profiles.role = 'admin'`), and anonymous public invitation reads/writes:
  - *Commerce & Entitlement*: `profiles`, `products`, `orders` (idempotent on `midtrans_order_id`, storing `checkout_context` JSON with `invitation_id` and requested `subdomain`), `order_items` (capturing `product_snapshot`), and `entitlements` (scoped to `user_id` and optionally `invitation_id`).
  - *Invitation Core*: `invitations` (holding denormalized `template_slug`, nullable/draft-safe `subdomain` until active or unique constraint on active claims, `status` in `draft | active | expired`, `expires_at`, `schema_version`, `content_data`, `active_sections`, `features`), `guests` (unique `(invitation_id, slug_name)` plus atomic `visit_count` and `last_visited_at`), and `rsvps` (`guest_name` free-text for open `RSVP`, `attendance` in `hadir | tidak_hadir | ragu`, `pax` 0–20, `message`, `is_hidden`).
  - *Telemetry*: append-only `visit_logs` recording raw visit timestamps, optional `guest_id`, `device_type`, and `user_agent`.
  - *Planner Persistence*: `budget_items` scoped per user via RLS storing category (Venue, Catering, Decoration, Attire/MUA, Documentation, Souvenir, or custom), label, estimated amount, actual amount, payment status (`belum | dp | lunas`), and timestamps, complementing client-side CSV export and optional external `delivery_url` support.
- **Idempotent Midtrans Fulfillment & Feature Mutations**: Checkout creates a `pending` order and `order_items` snapshot and requests a Midtrans Snap token. The Midtrans webhook endpoint validates the SHA-512 signature key and processes `settlement` / `capture` idempotently by `midtrans_order_id`: updating order status to `paid`, activating the target `Invitation` (claiming `Subdomain`, setting `status = 'active'`, and setting `expires_at = NOW() + 1 year` when newly activated), creating `Entitlement` rows for every purchased `Add-on`, mutating `invitations.features.remove_watermark = true` for `remove_watermark` upgrades, extending `expires_at` by one year for `extend_1_year` upgrades, and enabling admin impersonation + WhatsApp handoff for `Terima Beres`.
- **Shared Template Data Contract (from Blueprint & Prototype)**: Every `Template` implementation receives a strict shared TypeScript props contract so dashboard editors, previews, and live invitations remain 100% compatible as templates scale:

```ts
export interface InvitationData {
  groom: {
    fullName: string;
    nickName: string;
    fatherName: string;
    motherName: string;
    instagram?: string;
    photoUrl?: string;
  };
  bride: {
    fullName: string;
    nickName: string;
    fatherName: string;
    motherName: string;
    instagram?: string;
    photoUrl?: string;
  };
  quote?: {
    text: string;
    source?: string;
  };
  events: Array<{
    id: string;
    title: string;
    date: string;
    startTime: string;
    endTime?: string;
    venueName: string;
    address: string;
    mapsUrl?: string;
  }>;
  gallery: string[];
  gifts: Array<{
    bankName: string;
    accountNumber: string;
    accountHolder: string;
  }>;
  musicUrl?: string;
  coverImageUrl?: string;
}

export interface SectionConfig {
  cover: boolean;
  quote: boolean;
  couple: boolean;
  events: boolean;
  gallery: boolean;
  gifts: boolean;
  rsvp: boolean;
}

export interface FeatureFlags {
  remove_watermark: boolean;
}

export interface InvitationTemplateProps {
  data: InvitationData;
  activeSections: SectionConfig;
  guestName?: string;
  features: FeatureFlags;
  invitationId?: string;
  schemaVersion?: number;
  isPreview?: boolean;
}
```

- **Media & Distribution Guardrails**: Gallery uploads compress images client-side before writing to object storage and enforce a maximum of 12 gallery photos per `Invitation`. Background music (`musicUrl`) is chosen exclusively from a platform-curated track catalog (with an explicit mute/no-music option) rather than user-uploaded audio files. `Guest` distribution uses URL-safe `?to=` links paired with customizable WhatsApp templates (`{nama_tamu}`, `{link_undangan}`) that launch 1-click `wa.me` intents; public `RSVP` submissions and non-blocking visit telemetry endpoints enforce lightweight rate limiting and increment `guests.visit_count` atomically.
- **Landing Page UI & Design Tokens (from Approved Prototype)**: Build the Core Platform landing page using the Warm Editorial Ivory & Rose-Gold design system (`#FCF9F5` canvas, `#BE185D` Berry Rose primary CTA, `#2D5A47` Botanical Sage status/planner accent, `#1C1917` primary ink, `Cormorant Garamond` display serif, `Great Vibes` single-word script highlight, `Plus Jakarta Sans` UI sans, and Lucide/Phosphor SVG iconography with zero structural emojis), structured into: sticky floating pill navigation, hero with 3-pillar interactive ecosystem switcher and live `Subdomain` checker, trust strip, style-filtered `Template` catalog with Mobile (`390px`) vs Desktop Live Preview iframe modal, interactive 3-tab Dashboard & Wedding Budget Planner tour, live `Add-on` checkout calculator with Midtrans payment clarity, accessible FAQ accordion, and `prefers-reduced-motion` support.
- **Standardized Template Authoring**: Maintain a code-split dynamic template registry in the Invitation Engine and provide a documented repository agent skill that validates unique kebab-case `Template` slugs, scaffolds modular section components conforming to `InvitationTemplateProps`, registers dynamic imports, and generates corresponding catalog seed statements.

## Testing Decisions

- **Testing Philosophy**: Tests must assert observable external behavior, persisted state transitions, HTTP responses, and rendered DOM/accessibility outcomes across public module interfaces—never asserting private helper calls, internal CSS class names, or raw SQL strings.
- **Seam 1 — Core Application Module (Primary Seam)**: Wrap invitation draft/activation lifecycle, `Template` switching guards, `Subdomain` validation and anti-squatting race resolution, checkout calculation, idempotent Midtrans webhook fulfillment, `Entitlement` application (`Watermark` removal, `+1 year` validity extension, `Terima Beres` handoff), `Guest` bulk import and `wa.me` formatting, atomic visit counter increments, open `RSVP` submission and spam moderation, `Budget Item` persistence and CSV export, and Admin impersonate editing behind a high-level application module interface driven by two swappable external adapters: a Persistence Adapter (fast in-memory or embedded Postgres fake for unit/integration suites vs Supabase Postgres) and a Payment Gateway Adapter (deterministic fake Snap/webhook signer vs Midtrans).
- **Seam 2 — Invitation Engine Resolution & Rendering Contract (Secondary Seam)**: Test host-header `Subdomain` resolution (`active`, expired/past `expires_at`, and missing 404 pages), private `draft` preview authorization, `?to=` `Guest` greeting extraction, conditional visibility of every `SectionConfig` toggle across all three MVP `Template` implementations (`modern-minimal`, `classic-paper`, `floral-garden`), and `Watermark` guard enforcement.
- **Prior Art**: Greenfield repository—no existing test suite exists; tests built against these two seams will establish the baseline test architecture for the workspace.

## Out of Scope

- Paid third-party WhatsApp Business API or automated server-side WhatsApp blast queues (MVP uses 1-click `wa.me` links).
- Arbitrary user MP3/audio file uploads (MVP uses curated platform audio tracks only).
- Freeform drag-and-drop canvas template editing (typography, colors, and section layout remain locked per `Template`).
- Custom apex/bring-your-own domains per couple (MVP serves invitations via platform wildcard `Subdomain` only).
- Artificial tier-based limits on `Guest` count, `RSVP` count, or content revisions.
- Day-of event hardware integrations (QR reception check-in scanner apps, thermal receipt printers, AI photobooth kiosks).
- Pre-payment `Subdomain` locks or expiring holds during `draft` status.

## Further Notes

- Authoritative domain vocabulary lives in `GLOSSARY.md`; major architectural trade-offs are recorded in `docs/adr/0001` through `0004`.
- The approved interactive Landing Page UI reference (`landing-preview.html`) is preserved in BB thread storage and should guide component styling and interaction choreography during Phase 3 implementation.
- Recommended execution breakdown (for `/to-tickets`):
  1. **Phase 1**: Turborepo + pnpm monorepo setup, shared TypeScript contracts, 10-table PostgreSQL schema + RLS migrations + seed data, and Supabase Google/Email Auth.
  2. **Phase 2**: Invitation Engine wildcard `Subdomain` resolution, dynamic `Template` registry, visit tracking + `RSVP` endpoints, template authoring skill, and the 3 MVP `Template` designs.
  3. **Phase 3**: Core Platform landing page + interactive preview modal, checkout + real-time `Subdomain` checker + Midtrans Snap & idempotent webhook, and the persistent Wedding Budget Planner add-on.
  4. **Phase 4**: Multi-`Invitation` User Dashboard (structured editor, section toggles, `Guest` + `wa.me`, visit analytics, `RSVP` moderation, Add-on store) and Admin Console (revenue metrics, catalog public/private management, private `Template` assignment, and `Terima Beres` impersonate edit).

## Comments

- Implemented across tickets `01`–`08` on branch `feat/adans-organizer-mvp` (merged through `684eebd`, review and visual hardening in `d4ec971`).
- Final verification: `pnpm turbo run typecheck test build --force` passed 14/14 tasks (93 tests across 20 files in `@adans/shared`, `@adans/core`, `@adans/invitations`, `@adans/platform`; Next.js production builds succeeded for both apps) plus Chromium `1440x900` and `390x844` visual verification.
