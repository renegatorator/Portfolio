# Phase 05 · Design system

**28 December 2026 · Foundations for Direction A · Homepage composition waits for Phase 06.** Start with [project state](PROJECT_STATE.md). Use [Phase 03](PHASE_03_VISUAL_DIRECTIONS.md), [Phase 04](PHASE_04_TECHNOLOGY.md), [decisions](DECISIONS.md) and the [remaining plan](REMAINING_IMPLEMENTATION_PLAN.md). This document records studio tokens, type, focus, motion, responsive rules and accessible primitives. It does not replace the live homepage, approve copy, change the public title, install packages, deploy or publish.

Application revision inspected before this work: `e358b82` on `development`. Existing pages keep the current layout, translations, prices, legal terms and live title. Next.js dev, build and start were not run in this checkout. No packages were installed.

## Scope

Phase 05 establishes the Direction A foundations. Phase 06 implements localized journeys on those foundations.

In this phase:

- Studio color, type, spacing, focus and motion tokens
- Light and dark counterparts
- Reduced-motion rules that keep reading order
- Keyboard and touch targets
- German wrapping on actions and labels
- Representative primitives: eyebrow, kinetic name, studio actions, portrait frame, ownership card and first-screen shell
- Token alignment for the known light-theme `--bg-secondary` mismatch

Out of this phase:

- Homepage restyle or new homepage composition
- Slice B copy
- Live title, prices, legal terms
- Tailwind, shadcn, Framer Motion, Three.js or any new package
- Restoring the constellation, gears or moving background
- A public specimen route

## Type

Phase 05 keeps the current system stack: `'Segoe UI', 'Helvetica Neue', Arial, sans-serif`. No webfont is added. A later webfont still needs owner approval and `next/font` subsetting.

Studio type tokens live in [studio.css](../src/styles/studio.css):

| Token              | Role                                     |
| ------------------ | ---------------------------------------- |
| `--studio-display` | Kinetic name, `clamp(3rem, 8vw, 5.5rem)` |
| `--studio-title`   | Ownership sentence and card titles       |
| `--studio-body`    | Supporting copy                          |
| `--studio-eyebrow` | Role line, uppercase, tracked            |

Live pages keep the current `Segoe UI` body size until Phase 06.

## Color, light and dark

Studio tokens sit beside the current `--primary` and `--bg-*` palette. Existing pages continue to consume the current tokens. Studio primitives consume `--studio-*`.

Dark studio ground is near-black with warm off-white text and a muted gold accent. Light studio ground is warm paper with near-black text and a darker gold accent. Text, muted copy, accent and primary actions meet WCAG AA contrast in the recorded token pairs. Focus uses a 3px ring with 4px offset, and `forced-colors` falls back to `CanvasText`.

The MUI light fallback for `--bg-secondary` now matches CSS `#f5f7fb`.

## Motion and reduced motion

Decorative motion is CSS only: name rise, portrait float, ring rotation, button sheen and card travel. Cards keep `opacity: 1` and move by transform. The portrait image stays visible. Name text stays in the document.

`prefers-reduced-motion: reduce` sets studio durations to `0ms` and turns those effects off. Name, portrait, actions and cards remain in the same order. Theme changes stay instant. There is no global `animation: none !important`.

## Responsive rules and German length

The studio shell is two columns above 900px and one column below it. On the stacked layout, copy and actions come first and the portrait follows. Actions wrap. Studio buttons use `white-space: normal` and `overflow-wrap: anywhere`, with a 48px minimum target. German labels such as “Zusammenarbeit besprechen” and “Sehen Sie, wie die Arbeit verantwortet wird” are the length check.

## Primitives

| Primitive     | Path                                  | Notes                                                    |
| ------------- | ------------------------------------- | -------------------------------------------------------- |
| StudioEyebrow | `src/components/studio/StudioEyebrow` | Role line                                                |
| KineticName   | `src/components/studio/KineticName`   | Semantic `h1`, overflow clip, no opacity hide            |
| StudioButton  | `src/components/studio/StudioButton`  | Native `button` or `a`, primary sheen, secondary outline |
| PortraitFrame | `src/components/studio/PortraitFrame` | Reserved image size, decorative ring `aria-hidden`       |
| OwnershipCard | `src/components/studio/OwnershipCard` | Transform reveal, reduced-motion parity in CSS           |
| StudioShell   | `src/components/studio/StudioShell`   | First-screen copy and portrait layout                    |

These primitives are not mounted on Home, Services, Contact or the legal pages. Current MUI header, language, theme, cookie and form controls stay in place.

## Representative states

A local HTML specimen in ignored `tmp/phase-05/` uses the compiled studio CSS. It is not a Next.js build and not the live site. Captures cover dark and light, 1440 and 390, keyboard focus, reduced motion, German wrapping and the ownership cards.

## Verification

- `npm test`, including `tests/design-foundations.test.ts`
- `tsc --noEmit`
- ESLint on the Phase 05 TypeScript paths
- Prettier on the changed source
- Specimen screenshots in `tmp/phase-05/shots/`

Skipped: Next.js dev, build and start in this checkout; isolated production smoke; live inquiry; field performance.

## What the local site shows after this phase

The local site still shows the current homepage, services, contact and legal pages. The live title remains “Senior Frontend Engineer · Independent Consultant”. Studio primitives do not appear on those pages. The only live visual change is the aligned MUI light fallback for `--bg-secondary`.

## What this phase did not do

- No homepage replacement
- No package install
- No Next.js dev, build or start in the working checkout
- No approval of Phase 02 candidate copy
- No public use of the current client name
- No presentation of Python, backend or system design as established delivery
- No start of Phase 06
