# Wise.com Design System on Core Platform and Adaptive CSS 3D Choreography

Status: accepted

Following product feedback on the initial MVP visual presentation, the Core Platform UI lacked visual energy, signature kinetic interactions, and compelling 3D invitation previews on landing and template views. We decided to:

1. Adopt the **Wise.com (`wise.design`) visual language and motion grammar** across the entire `Core Platform` (`apps/platform`) — high-contrast `#9FE870` Bright Lime CTAs, `#163300` Deep Forest Green contrast bands, `#0E0F0C` near-black ink, `#E8EBE6` Sage Mist bento surfaces, condensed bold display headings (`font-display`), Wise-style inline Subdomain + fee-timeline calculator cards, spring pill scale feedback, and Deep Forest 3D showcase bands — while preserving the 3 distinct romantic wedding palettes (`modern-minimal`, `classic-paper`, `floral-garden`) inside `Invitation Engine` (`apps/invitations`).
2. Implement 3D interaction across both apps using **layered CSS 3D Perspective (`perspective: 1200px`, `transform-style: preserve-3d`, `rotateX/Y`, `translateZ`) + Framer Motion Spring Physics + lightweight SVG/HTML ambient particles**, with adaptive desktop pointer-tilt and mobile floating/tap choreography, rather than a full WebGL/Three.js scene.

We chose CSS 3D + Framer Motion over Three.js/React-Three-Fiber because wedding invitation typography, Indonesian copy, interactive inputs, and guest cards require pixel-crisp DOM rendering, instant first-paint performance inside mobile WhatsApp in-app browsers, seamless `useReducedMotion()` support, and reliable headless JSDOM/Vitest testability without requiring WebGL contexts. Reversing to WebGL later remains confined to visual components without affecting `@adans/core` or `@adans/shared` contracts.
