# Adans Organizer Design System (`MASTER.md`)

Authoritative UI/UX design tokens, accessibility rules, 3D choreography, and art directions for **Adans Organizer** (`Core Platform` & `Invitation Engine`), harmonized with the Wise.com (`wise.design`) aesthetic for `Core Platform` and mobile-first 3D wedding experiences for `Invitation Engine`.

---

## 1. Core Brand Palette (`Core Platform` — Botanical Green & Romantic Rose Pink)

| Token | Hex | CSS Variable | Usage |
| :--- | :--- | :--- | :--- |
| Clean Canvas | `#FFFFFF` | `--background` | Primary page canvas and elevated cards |
| Soft Rose Blush Band | `#FDF2F6` | `--bg-blush` | Warm romantic section bands, soft highlights, wedding accents |
| Soft Mint Sage Band | `#EFF6F1` | `--bg-sunk` | Alternating botanical bands, widget wells, subtle containers |
| Botanical Sage Mist | `#E6EFE9` | `--muted` | Tour card tracks, tab wells, secondary surfaces |
| Deep Botanical Ink | `#101C15` | `--foreground` | Display headings, primary body copy (`>= 13:1` on white) |
| Muted Forest Ink | `#3A4A41` | `--muted-foreground` | Subtitles and secondary copy (`>= 8:1` contrast) |
| Subtle Forest Ink | `#54685D` | `--subtle-foreground` | Captions, table metadata, helper labels (`>= 5.4:1`) |
| Rose Berry Pink | `#C81E56` | `--primary` | Primary CTA fills, romantic highlights (`#FFFFFF` ink on fill, `>= 5.5:1`) |
| Rose Berry Hover | `#AD1648` | `--primary-hover` | Hover fill for primary pink CTA buttons |
| Deep Forest Green | `#133A27` | `--forest` | Dark showcase bands, secondary CTA buttons, footer, active nav pills |
| Deep Forest Hover | `#1B4D35` | `--forest-hover` | Interactive hover on inverse green buttons |
| Fresh Mint Accent | `#8EE8B6` | `--mint` | Verified `Subdomain`, availability checks, accents on dark green |
| Soft Blush Rose Accent | `#FCE7F0` | `--accent-blush` | Light pink highlight pills and romantic callouts (`#9D174D` / `#133A27` ink) |
| Soft Blush Tint | `#FBCFE8` | `--pink-soft` | High-contrast rose text/chips on `#133A27` dark green (`9.1:1`) |
| Fresh Mint Soft | `#D9F5E3` | `--accent-mint` | Available `Subdomain` pill, WhatsApp & positive confirmations |
| Champagne Gold | `#9A5B13` | `--gold` | DP/pending badges (on `#FEF6E6`) |
| Subtle Border | `rgba(19,58,39,0.13)` | `--border` | Card borders, table rules, dividers |
| Strong Border | `rgba(19,58,39,0.24)` | `--border-strong` | Interactive outline controls and calculator frames |
| Destructive | `#B91C1C` | `--destructive` | Reserved/unavailable `Subdomain` error, destructive confirm (distinct from rose brand pink) |
| Focus Ring | `#133A27` | `--ring` | Visible `:focus-visible` outlines |

---

## 2. Typography Stack

- **Bold Display Sans (`Core Platform` Headings):** `Syne` + extra-bold `Plus Jakarta Sans` (`font-display`, weights `800`/`900`, tight tracking `-0.04em`, tight leading `0.88`–`0.94`) inspired by *Wise Sans* for billboards, hero headlines, and deep-forest showcase headers.
- **Editorial Serif & Script (`Invitation Engine` & Brand Accents):** `Cormorant Garamond` (`500`, `600`, `700`) and `Pinyon Script` (`400`, sparingly for single highlight words or wedding monograms).
- **UI & Body Sans:** `Plus Jakarta Sans` (`400`, `500`, `600`, `700`, `800`) — forms, tables, buttons, badges. Always apply `tabular-nums` on IDR prices, countdown timers, and analytics counters.

---

## 3. Motion, Adaptive 3D & Accessibility Rules

1. **Zero Structural Emojis:** Always use `lucide-react` vector SVG icons (`shrink-0`, stroke `1.75`–`2`). Pair decorative icons with `aria-hidden="true"`, and label standalone icon buttons with `aria-label`.
2. **Adaptive CSS 3D & Spring Physics (`ADR-0005`):**
   - Wrap interactive 3D showcase cards and digital gift cards in `perspective: 1200px` + `transform-style: preserve-3d` with layered `translateZ(...)` children and subtle specular sheen.
   - **Desktop**: respond to pointer movement with spring `rotateX`/`rotateY` tilt and light reflection.
   - **Mobile (`375px`–`430px`)**: gracefully use ambient 3D floating oscillation, tap/click 3D flip transitions, and `overflow-x-clip` / constrained perspective frames so zero horizontal overflow occurs.
   - Interactive pill buttons apply subtle spring scale feedback (`hover:scale-[1.03]`, `active:scale-[0.98]`).
3. **Interactive Controls & JSDOM Safety:**
   - Semantic `<button>` with `aria-expanded` for FAQs, `role="switch"` + `aria-checked` for `SectionConfig` toggles, `role="dialog"` + `aria-modal="true"` for modals, and semantic `<table>` inside `overflow-x-auto`.
   - Always check `useReducedMotion()` and guard `whileInView` visibility on `"IntersectionObserver" in window` so automated tests and reduced-motion users see immediate visible content.

---

## 4. MVP `Template` Art Directions (`Invitation Engine`, Mobile-First 9:16 3D)

1. **`modern-minimal` (Minimalist Editorial 3D):**
   - Crisp `#FFFFFF`/`#FAFAFA` canvas, `#18181B` ink, hairline dividers, floating 3D architectural cover frame (`translateZ` portrait + guest plaque), subtle floating light motes, and 3D monochrome platinum digital gift cards.
2. **`classic-paper` (Vintage Deckle-Edge 3D Envelope):**
   - Textured parchment (`#FAF5EC`/`#F4ECE0`), `#4A3728` ink, `#8B5A2B` antique bronze, **true 3D folding envelope flap (`rotateX(-175deg)`)** with raised 3D wax seal (`translateZ(26px)`), popping parchment invitation letter, golden ambient motes, and 3D antique gold embossed gift cards.
3. **`floral-garden` (Romantic Botanical 3D Arch):**
   - Sage green (`#2D5A47`, `#E2EDE6`) and pastel cream (`#F7FAF8`) palette, **3D layered botanical arch** with foreground corner foliage sprigs (`translateZ(42px)`), drifting SVG sage leaves/petals, and 3D emerald digital gift cards.
