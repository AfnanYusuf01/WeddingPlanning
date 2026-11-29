# 01: Walking Skeleton — Monorepo, modern-minimal Template, & Public Preview

**What to build:** Stand up the two-application workspace (`Core Platform` and `Invitation Engine`), shared `Template` data contract, and automated test harness across both agreed seams (Core Application Module with swappable persistence and payment adapters, plus Invitation Engine rendering and host-resolution contract), delivering an end-to-end public preview of the first 9:16 mobile-first `Template` (`modern-minimal`) seeded in the universal product catalog.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [ ] Both workspace applications (`Core Platform` and `Invitation Engine`) and shared packages install, typecheck, build, and run automated tests cleanly from the root workspace runner.
- [ ] Shared data contract enforces `InvitationData`, `SectionConfig` (`cover`, `quote`, `couple`, `events`, `gallery`, `gifts`, `rsvp`), `FeatureFlags` (`remove_watermark`), and `InvitationTemplateProps`.
- [ ] Universal product catalog persistence and initial seed data include the public, active `modern-minimal` `Template` with default section metadata and base pricing.
- [ ] Dynamic code-split `Template` registry resolves `modern-minimal` and serves both a public catalog preview (with `frame-ancestors` headers permitting `Core Platform` iframe embedding) and a local developer dummy-data preview.
- [ ] The `modern-minimal` `Template` renders editorial minimalist typography with hairline dividers, honors every `SectionConfig` toggle independently, displays a personalized `Guest` greeting from `?to=`, allows copying digital gift account numbers, supports play/pause audio controls, and renders or hides the platform `Watermark` footer according to `remove_watermark`.
- [ ] Automated test harnesses for Seam 1 (Core Application Module with persistence and payment adapters) and Seam 2 (Invitation Engine rendering contract) run in CI/local checks and verify catalog retrieval plus `modern-minimal` rendering across section toggles, `?to=` parameters, and `Watermark` states.
