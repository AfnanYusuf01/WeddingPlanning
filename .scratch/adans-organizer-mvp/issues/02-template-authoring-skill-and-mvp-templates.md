# 02: Template Authoring Skill, classic-paper, & floral-garden Templates

**What to build:** Deliver the standardized repository agent skill for authoring new wedding `Template` designs alongside the remaining two curated 9:16 MVP `Template` offerings—`classic-paper` (warm textured ivory aesthetic with wax-seal envelope opening) and `floral-garden` (romantic sage-and-cream botanical aesthetic with lightweight SVG foliage)—registered for code-splitting, seeded in the product catalog, and viewable in public and developer previews.

**Blocked by:** 01: Walking Skeleton — Monorepo, modern-minimal Template, & Public Preview

**Status:** ready-for-agent

- [ ] Repository template-authoring agent skill defines deterministic validation of unique kebab-case `Template` slugs, modular section scaffolding conforming to `InvitationTemplateProps`, dynamic code-split registration, catalog product seed generation, and typecheck/preview verification.
- [ ] Both `classic-paper` and `floral-garden` `Template` implementations are scaffolded using the modular section structure, registered in the dynamic code-split registry, and seeded as active public `Template` items in the product catalog.
- [ ] Both `classic-paper` and `floral-garden` render mobile-first 9:16 layouts honoring their signature aesthetics, toggle every `SectionConfig` section cleanly without layout breakage, display `?to=` `Guest` greetings on the cover, support digital gift copy and music play/pause controls, and enforce the `Watermark` footer guard.
- [ ] Seam 2 contract tests verify section toggling, `?to=` `Guest` greeting display, and `Watermark` visibility across all three MVP `Template` designs (`modern-minimal`, `classic-paper`, and `floral-garden`).
