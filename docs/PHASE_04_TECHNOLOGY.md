# Phase 04 · Technology decisions

**28 December 2026 · Merged in #183 · Kept as the stack record.** Start with [project state](PROJECT_STATE.md). Use [positioning](POSITIONING.md), [decisions](DECISIONS.md), [Phase 03](PHASE_03_VISUAL_DIRECTIONS.md) and the [remaining plan](REMAINING_IMPLEMENTATION_PLAN.md). This document records the technology recommendation for Direction A. Phase 05 foundations follow it. It does not approve copy, a new public title, installations, deployment or publication.

Application revision inspected: `8968421` on `development`. Production pages, translations, prices, legal terms, the live title and `package.json` were not changed. Next.js dev, build and start were not run in this checkout. No packages were installed. No isolated production build or field performance run was made in this phase.

## Direction first

Rene chose **Direction A, the cinematic ownership studio**. Technology follows that concept.

Direction A needs a dark editorial layout with a warm-light counterpart, a portrait in a moving frame, a kinetic name, an animated primary action, ownership cards that rise on scroll, and a reduced-motion reading order that stays intact. The Phase 03 concept delivered those effects with HTML, CSS keyframes, CSS transitions and `IntersectionObserver`. It used no React animation library, no canvas and no 3D scene.

The live title remains **Senior Frontend Engineer · Independent Consultant**. The senior-software-engineer request is still unconfirmed. Python, backend and system design remain developing expertise.

## Current stack

The application is Next.js 16.4.5 Pages Router, React 19.2.4 and strict TypeScript. Localization is `next-i18next`. Theme tokens live in [global CSS](../src/styles/globals.css). Layout and most presentation live in SCSS Modules. MUI 7 and Emotion supply the theme provider, baseline, and selected controls. [\_document](../src/pages/_document.tsx) extracts Emotion critical CSS for SSR.

| Layer                           | What is already in the product                                                                                                                                                                       | Relevance to Direction A                                                                      |
| ------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| Next.js and React               | Pages Router, `next/image`, static props, locale routing                                                                                                                                             | Keep. The studio is a page composition, not a framework change.                               |
| SCSS Modules and CSS tokens     | 38 style files, reduced-motion mixins, portrait pose variables                                                                                                                                       | Own the editorial layout, frame, sheen and reveals.                                           |
| MUI and Emotion                 | Theme, `CssBaseline`, hero and cookie buttons, language `Select`, theme toggle, contact `Alert`, hidden Projects controls                                                                            | Keep for existing accessible controls and SSR theming. Do not assume removal.                 |
| Motion already present          | [Reveal](../src/components/UI/Reveal/Reveal.tsx), [viewport pose](../src/utils/hooks/useViewportPose.ts), [reduced-motion hook](../src/utils/hooks/useReducedMotion.ts), CSS transitions on the hero | Enough to extend for name rise, frame motion, button sheen and card reveals.                  |
| Contact                         | Native fields, React Hook Form, one send route                                                                                                                                                       | Unchanged. Direction A does not require a form rewrite.                                       |
| Three.js, Fiber, Drei           | Present in `package.json`. [TechBackground](../src/components/background/TechBackground.tsx) is not imported by the current page layouts.                                                            | Leave unmounted. Direction A is photographic and editorial. Do not restore the constellation. |
| Tailwind, shadcn, Framer Motion | Not application dependencies. Tailwind appears only as a transitive lockfile entry of email tooling.                                                                                                 | Not required by Direction A.                                                                  |

Phase 01 found no blocking MUI constraint for hierarchy or storytelling. That finding still holds for Direction A. Hero buttons already take studio-like SCSS overrides on top of MUI. The language selector and theme toggle still depend on MUI keyboard and overlay behavior.

Known costs that Direction A does not by itself justify rewriting: two styling paths, MUI `!important` overrides, and a light-theme `--bg-secondary` mismatch (`#f5f7fb` in CSS, `#d7e6f6` in [theme fallbacks](../src/utils/themeUtils.ts)). Those belong to token ownership in Phase 05, not to a stack migration.

## Benchmark against Direction A

| Studio need                                   | Current stack                                                                 | Gap                                                                                                            |
| --------------------------------------------- | ----------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| Dark editorial ground, warm-light counterpart | `data-theme` tokens, first-paint theme script, light and dark already shipped | Token values and type scale, not a new styling system.                                                         |
| Portrait frame, float, rotating ring          | `next/image` portrait, pose hook, CSS transforms                              | New frame chrome and CSS keyframes. Keep the portrait visible for LCP.                                         |
| Kinetic name                                  | Semantic `h1` today, no overflow rise                                         | CSS overflow clip and `translateY` on the name lines.                                                          |
| Animated primary action                       | MUI `Button` with SCSS hover on the icon                                      | Sheen can be a CSS `::after` on the existing button or a later native studio CTA.                              |
| Scroll-revealed ownership cards               | `Reveal` plus `IntersectionObserver`                                          | Tune delay, distance and reduced-motion parity. Current Reveal keeps opacity at 1 and only offsets transform.  |
| Reduced motion                                | Mixins, hook, and per-component media queries                                 | One studio rule: decorative motion off, same reading order, portrait still, sheen off.                         |
| Premium finish                                | System Segoe UI stack, SCSS radii and shadows                                 | Type, spacing and grain are design tokens. A webfont, if chosen later, can use `next/font` already in Next.js. |

The Phase 03 cards started at `opacity: 0` until observed. Production must not copy that if it would hide content before script, or hide the LCP portrait. Prefer transform-led motion, with opacity used only where content remains available without it.

## Options compared

### 1. Keep the current stack

Keep Next.js, React, TypeScript, `next-i18next`, SCSS Modules, CSS tokens, MUI and Emotion. Implement Direction A motion with CSS and the existing observer and pose hooks. Keep contact delivery on the current server path.

This is the smallest stack that can deliver the studio motion and finish. It preserves SSR, locales, the inquiry path and current keyboard behavior. The remaining work is composition, tokens and motion rules.

### 2. Selective replacement

Replace one control only after a demonstrated failure: for example a studio CTA that cannot meet focus, contrast or sheen on MUI `Button`, or a language control that cannot meet the editorial header.

A native studio CTA with SCSS is a plausible later comparison. It is not required to start Phase 05. Replacing MUI `Select` would mean rebuilding keyboard, typeahead, focus return and locale routing. No such failure is demonstrated.

### 3. Larger migration

Move styling to Tailwind or shadcn, add Framer Motion, restore Three.js, or rewrite MUI out of the tree.

None of these is required by Direction A. Tailwind and shadcn would replace a working SCSS and token system. Framer Motion would add runtime for effects the concept already achieved in CSS. Three.js would restore a background Rene asked to retire. A site-wide MUI removal would touch hydration, theme SSR, the language selector, dialogs and hidden Projects, with no measured studio benefit. IMP-18 already defers a stack rewrite without a blocking constraint.

## Recommendation

**Keep the current stack.** Implement Direction A with SCSS Modules, CSS custom properties, CSS keyframes and transitions, `IntersectionObserver`, and the existing reduced-motion and viewport-pose hooks. Keep MUI and Emotion for the theme provider, baseline and current interactive controls. Keep Pages Router, React, TypeScript and `next-i18next`.

Do not add Tailwind, shadcn, Framer Motion, GSAP or Three.js for this direction. Do not install packages in this phase. Revisit a selective replacement only if Phase 05 shows a specific control failing a recorded requirement.

This recommendation is ready for Rene’s review. It is not yet an approved architecture for implementation.

## Budgets

These are decision budgets for later work. They are not new measurements. Phase 01 local figures remain historical context only: Home portrait LCP in that isolated sample, uncompressed script sums, and unknown field Core Web Vitals. IMP-14 still requires an authorized connected measurement before causal performance claims.

| Budget            | Rule for Direction A                                                                                                                          |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| Dependencies      | No new runtime UI or motion package for the studio.                                                                                           |
| Motion runtime    | CSS on the compositor for transform and opacity. Observer callbacks stay small. No animation library.                                         |
| LCP               | Portrait remains in the first HTML, with reserved dimensions. Do not start the LCP image at `opacity: 0`.                                     |
| CLS               | Reserve portrait, header and card space. Motion must not change layout size.                                                                  |
| Concurrent motion | Limit infinite decoration to the portrait frame, optional ambient drift, and the primary-button sheen. Pause off-screen work.                 |
| Input             | Passive scroll listeners. Pointer pose only for fine hover pointers, as the current pose hook already does.                                   |
| Reduced motion    | Decorative animation and transition off. Name, portrait, cards and actions remain visible in reading order.                                   |
| JavaScript        | No new client bundle for motion. Three.js stays unmounted. Dormant-package removal is IMP-17, a separate change.                              |
| Fonts             | Keep the current system stack until Phase 05 chooses type. If a webfont is approved later, self-host through `next/font` and subset it.       |
| CSS ownership     | Studio color, type and motion tokens live in global CSS. Components consume them through SCSS Modules. Align MUI fallbacks with those tokens. |

## Reduced motion

`prefers-reduced-motion: reduce` turns off name rise, portrait float, ring rotation, button sheen, ambient drift and card travel. The same text, portrait, actions and ownership cards remain. Focus order does not depend on animation. Theme changes stay instant. The existing reduced-motion mixin and hook are the implementation path. A global `animation: none !important` like the concept page is too blunt for production, because it would also freeze useful state transitions that Phase 05 may still need to keep instant rather than remove.

## Migration boundaries

In scope for later approved phases: homepage studio composition, portrait frame, button treatment, scroll reveals, token alignment, and representative states.

Out of scope unless a later decision says otherwise: contact API, Redis, Resend, reCAPTCHA, prices, legal terms, unapproved copy, the live title, Projects visibility, CV files, restoring the moving background, and any package install.

MUI stays mounted for the language selector, theme toggle, cookie actions, contact alert and other current controls. A studio CTA may later be compared as a native control. That comparison is optional and local. It is not a license to replace the form or the header.

Pages Router stays. App Router is unrelated to Direction A.

Slice B remains blocked on copy approval and does not wait for this visual stack decision. If Slice B ships first, it keeps the current layout.

## Rollback

Each later visual change lands as its own reviewed pull request into `development`. Reverting that pull request restores the previous layout. There is no data migration.

Keep the current homepage until an approved Phase 06 slice replaces it. If a later selective replacement is authorized, keep the old control until the new one passes keyboard, focus, SSR and locale checks.

Reduced-motion and theme behavior stay on the existing `data-theme` and media-query paths, so a motion revert does not require a theme rewrite.

If Direction A is later rejected, this document is withdrawn with the visual choice. The current stack remains the default.

## What this phase did not do

- No production page, translation, price, legal, title or stack change.
- No package install.
- No Next.js dev, build or start in the working checkout.
- No approval of Phase 02 candidate copy.
- No public use of the current client name.
- No presentation of Python, backend or system design as established delivery.
- No start of Phase 05, Slice B or production visual work.
