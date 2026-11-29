# Adans Organizer Design System (`MASTER.md`)

Authoritative UI/UX design tokens, accessibility rules, and art directions for **Adans Organizer** (`Core Platform` & `Invitation Engine`), derived from `/ui-ux-pro-max`, `/ui-styling`, and the approved prototype (`/home/afnan06/.bb/thread-storage/thr_jugddaxzfa/landing-preview.html`).

---

## 1. Core Brand Palette (`Core Platform`)

| Token | Hex | CSS Variable | Usage |
| :--- | :--- | :--- | :--- |
| Ivory Canvas | `#FCF9F5` | `--background` | Page canvas, warm editorial base |
| Elevated Card | `#FFFFFF` | `--card` | Cards, modals, floating pill navbar, form panels |
| Warm Cream | `#F4EDE4` | `--muted` | Alternating editorial sections, tab pills, subtle containers |
| Blush Highlight | `#FDF2F6` | `--accent-blush` | Eyebrow pills, featured highlights, WhatsApp tour card |
| Botanical Sage Soft | `#ECF4F0` | `--accent-sage-soft` | Available status pill, budget progress, positive badges |
| Primary Ink | `#1C1917` | `--foreground` | Headings, body copy, dark footer |
| Secondary Ink | `#57534E` | `--muted-foreground` | Subtitles, descriptions (WCAG AA >= 4.5:1 on `#FCF9F5`) |
| Muted Meta Ink | `#78716C` | `--subtle-foreground` | Captions, table headers |
| Primary CTA (Berry Rose) | `#BE185D` | `--primary` | Primary action buttons, active accents (`#FFFFFF` text) |
| Primary Hover | `#9D174D` | `--primary-hover` | Hover state for primary buttons |
| Botanical Sage | `#2D5A47` | `--sage` | Planner actions, WhatsApp CTA, live/paid status |
| Champagne Gold | `#9A5B13` | `--gold` | DP/pending status badges, editorial kickers (on `#FEF6E6`) |
| Subtle Border | `#E7DFD5` | `--border` | Card borders, table rules, dividers |
| Strong Border | `#D6CBBF` | `--border-strong` | Interactive outline controls, modal preview frames |
| Destructive | `#B91C1C` | `--destructive` | Reserved/unavailable subdomain error, destructive confirm |
| Focus Ring | `#BE185D` | `--ring` | Visible `:focus-visible` keyboard outlines |

---

## 2. Typography Stack

- **Display Serif:** `Cormorant Garamond` (`500`, `600`, `700`, normal & italic) — hero headline, section titles, `Template` card headings, price display.
- **Script Accent:** `Great Vibes` (`400`) — strictly restrained to single-word editorial highlights (e.g., *elegan* in Hero) or botanical invitation monograms. Never use for dense UI labels or body text.
- **UI & Body Sans:** `Plus Jakarta Sans` (`400`, `500`, `600`, `700`) — body text, forms, tables, buttons, badges. Always apply `tabular-nums` on IDR prices, countdown timers, and dashboard analytics counters.

---

## 3. Component & Accessibility Rules

1. **Zero Structural Emojis:** Always use `lucide-react` vector SVG icons with consistent stroke width (`1.75`–`2`). Pair decorative icons beside visible text with `aria-hidden="true"`, and give standalone icon buttons explicit `aria-label` attributes.
2. **Contrast & Focus:** Normal text maintains `>= 4.5:1` contrast against its surface. All interactive elements (`button`, `a`, `input`, `role="switch"`) must have `cursor-pointer` (where clickable) and visible `:focus-visible` outlines (`ring-2 ring-[#BE185D] ring-offset-2`).
3. **Interactive Controls:**
   - Use semantic `<button>` with `aria-expanded` for FAQs, `role="switch"` + `aria-checked` for `SectionConfig` toggles, `role="dialog"` + `aria-modal="true"` for the Live Preview modal (with Escape key close), and semantic `<table><thead><tbody>` wrapped in `overflow-x-auto` for guest lists, analytics, and `Budget Item` tables.
4. **Responsive & Motion Safety:**
   - Zero horizontal page overflow across `375px` mobile, `768px` tablet, `1024px` laptop, and `1440px` desktop.
   - Respect `@media (prefers-reduced-motion: reduce)` in CSS and `useReducedMotion()` in Framer Motion so non-essential animations render immediately in their final state.

---

## 4. MVP `Template` Art Directions (`Invitation Engine`, Mobile-First 9:16)

1. **`modern-minimal` (Minimalist Editorial):**
   - Pure white / off-white (`#FFFFFF` / `#FAFAFA`) canvas, crisp `#18181B` ink, thin 1px `#E4E4E7` symmetrical dividers, high-contrast serif (`Cormorant Garamond`) + modern geometric sans (`Plus Jakarta Sans`), subtle staggered fade-in entrances.
2. **`classic-paper` (Vintage Deckle-Edge):**
   - Warm textured parchment (`#FAF5EC` / `#F4ECE0`), deep espresso ink (`#4A3728`), antique gold/bronze accents (`#8B5A2B`), interactive wax-seal envelope opening interaction on the `cover` section, classic editorial serif typography.
3. **`floral-garden` (Romantic Botanical):**
   - Soft sage green (`#2D5A47`, `#E2EDE6`) and pastel cream (`#F7FAF8`) palette, lightweight inline SVG botanical corner/divider motifs (no heavy raster payloads), arch photo/card frames, `Great Vibes` couple initials paired with `Cormorant Garamond` and `Plus Jakarta Sans`.
