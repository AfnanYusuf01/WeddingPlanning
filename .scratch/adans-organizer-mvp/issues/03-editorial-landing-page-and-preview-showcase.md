# 03: Adans Organizer Editorial Landing Page & Interactive Preview Showcase

**What to build:** Build the public **Adans Organizer** marketing landing experience on `Core Platform` following the approved *Warm Editorial Ivory & Rose-Gold* visual design system, enabling prospective couples to explore the three ecosystem pillars, check real-time `Subdomain` availability, filter public `Template` offerings, test live interactive `Template` previews in `390px` Mobile vs Desktop viewports, interact with the 3-tab Dashboard & Wedding Budget Planner tour, calculate modular `Add-on` pricing, and browse the FAQ.

**Blocked by:** 01: Walking Skeleton — Monorepo, modern-minimal Template, & Public Preview

**Status:** ready-for-agent

- [ ] Visual styling implements the approved **Adans Organizer** token system (`#FCF9F5` canvas, `#BE185D` Berry Rose primary CTA, `#2D5A47` Botanical Sage accent, `#1C1917` primary ink with >= 4.5:1 contrast, `Cormorant Garamond` display serif, `Great Vibes` single-word script highlight, `Plus Jakarta Sans` UI sans, vector SVG icons only with zero structural emojis, visible keyboard focus rings, and `prefers-reduced-motion` support).
- [ ] Sticky floating pill navigation links cleanly to the `Template` catalog, interactive dashboard tour, pricing calculator, FAQ, login, and invitation creation flow.
- [ ] Hero section presents the interactive 3-pillar ecosystem switcher (Wildcard `Subdomain` Invitations, Interactive Wedding Budget Planner, and WhatsApp `Guest` Sharing & Analytics) paired with a live debounced `Subdomain` checker that flags strings under 3 characters, reserved words (`www`, `admin`, `api`, `app`, `preview`, `dev`, `mail`), and already-claimed active `Subdomain` names.
- [ ] Catalog showcase queries active public `Template` items, supports visual style filter chips, and opens an accessible Live Interactive Preview modal embedding the `Invitation Engine` preview iframe with a working `390px` Mobile vs Desktop viewport switcher and a primary CTA that routes into authentication and `draft` creation for the chosen `Template`.
- [ ] Interactive 3-tab tour (Section Toggles, `Guest` WhatsApp Sharing, Wedding Budget Planner), live modular `Add-on` checkout price calculator with Midtrans payment clarity, and accessible `aria-expanded` FAQ accordion function cleanly across `375px` mobile through `1440px` desktop viewports with zero horizontal overflow.
