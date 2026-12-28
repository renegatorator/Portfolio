# Phase 03 · Visual directions

**28 December 2026 · Revised exploration · No direction is approved.** Start with [project state](PROJECT_STATE.md). Use [positioning](POSITIONING.md), [decisions](DECISIONS.md), [Phase 02](PHASE_02_CONTENT_STRATEGY.md) and [IMP-13](IMPROVEMENT_REGISTER.md). This document does not approve a visual direction, copy, title, prices, legal terms, architecture or implementation.

Application revision inspected: `5180a32` on `development`. Production pages were not changed. The first static concepts were rejected as a step backwards in design and premium UX. This revision replaces that exploration.

Comparison images live in ignored `tmp/phase-03/shots-v3/`. They are not committed. Desktop captures are 1440 × 900. Mobile captures are 390 × 844. Motion is shown with more than one frame: entrance at about 80 ms, a later frame, hover or pulse, and a scrolled state. These are local HTML concepts, not the production Next.js site. A thin review banner sits outside each concept page. The page itself reads as the proposed site. Planning notes stay in this document.

## Owner feedback recorded, not approved

Rene asked the site to focus on a single engineer who owns work end to end: modernizing, optimizing, setting project conventions and rules, and related strengths already supported by the project docs. He wants to market himself as a senior software engineer, not boxed into a narrow frontend title. Python, backend and system design remain developing expertise. They must not be presented as established delivery.

This request needs his confirmation before any public use. Phase 02 and D01 still keep “Senior Frontend Engineer · Independent Consultant” and treat backend work as developing expertise. D12 still rejects established full-stack positioning. The live site keeps the current title. The concept pages show the requested title as proposed-site copy. They do not carry an “unapproved title” label. Tenure on the concepts is “more than seven years in frontend engineering,” matching the confirmed record. Developing expertise appears only as a quiet later line.

Services may remain if later planning still recommends the page. It is not the main story.

## What was compared

Two directions were rebuilt. A third was not added.

| Direction                          | Intent                                                                                        | First screen                                                                |
| ---------------------------------- | --------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| **A · Cinematic ownership studio** | Premium personal studio. Large type, portrait, animated CTA, scroll-revealed ownership cards. | Name entrance, ownership sentence, portrait with moving ring, team action.  |
| **B · Living ownership canvas**    | The homepage is a moving diagram of how one engineer owns a change.                           | Identity panel plus an animated path, stage controls and a written readout. |

Both keep the portrait, anonymous client, team inquiry, hidden Projects decision and current public facts. Neither restores the constellation, gears or Three.js background. Neither invents clients, metrics or outcomes.

Proposed concept title, not published: Senior Software Engineer · Independent Consultant. Current public title remains Senior Frontend Engineer · Independent Consultant until Rene confirms a change.

## Direction A · Cinematic ownership studio

Dark or warm-light studio ground, kinetic name reveal, floating portrait, rotating frame, sheen on the primary button, and ownership cards that rise on scroll. Reduced motion turns those effects off and leaves the same reading order.

**Desktop.** Name, ownership sentence and portrait share the first screen. Modernize, Optimize and Conventions appear after scroll.

**Mobile.** Name, sentence and “Discuss working together” come first. The portrait follows. The ownership cards sit below the fold.

**Strength.** Premium first impression, clear single-owner story, motion that supports hierarchy.

**Cost.** Less inspectable than an operable diagram. A hurried reader still has to scroll for the three ownership cards.

## Direction B · Living ownership canvas

A split canvas. The left panel holds identity and contact. The right panel animates a path through a change, with Modernize, Optimize, Conventions and Review. The same explanation stays in text. Developing expertise is a quiet line below the canvas, not a hero disclaimer.

**Desktop.** A reader can change stage without leaving Home. The team action stays visible.

**Mobile.** Identity and contact come first. The living diagram sits on the next scroll.

**Strength.** Memorability and a visible ownership path.

**Cost.** Higher motion, maintenance and accessibility load. The diagram must never be the only way to understand the work.

## Comparison

Scores are judgments from the revised captures, not visitor tests. 5 is stronger for a premium single-owner story.

| Criterion                        | A · Cinematic | B · Canvas | Note                                                                                                     |
| -------------------------------- | ------------- | ---------- | -------------------------------------------------------------------------------------------------------- |
| Professional seniority           | 5             | 4          | A reads as a senior personal practice. B reads as a crafted instrument.                                  |
| First impression                 | 5             | 4          | A is calmer and more photographic. B splits attention with the diagram.                                  |
| Trust                            | 4             | 4          | Both keep anonymous facts and labeled limits. B must keep the diagram from looking like a client result. |
| Memorability                     | 4             | 5          | B’s moving path is easier to recall. A relies on portrait, type and motion.                              |
| Clarity of engineering ownership | 4             | 5          | B makes the ownership stages operable. A states them, then shows cards.                                  |
| Quality of supporting evidence   | 3             | 4          | Neither yet publishes approved retry-test copy. B at least lets a reader inspect stages.                 |
| Conversion journey               | 5             | 4          | A keeps one obvious team action. B keeps the action beside a competing canvas.                           |
| Mobile                           | 4             | 3          | A keeps contact then portrait. B pushes the distinctive diagram down.                                    |
| Desktop                          | 5             | 4          | A uses width for portrait and type. B uses width for the split canvas.                                   |
| Accessibility                    | 4             | 3          | Both need reduced-motion parity. B also needs keyboard and live-region checks for stages.                |
| Performance                      | 4             | 3          | Both add motion. B adds more first-screen animation and state.                                           |
| Implementation complexity        | 3             | 2          | Both exceed the current static layout. B needs a durable diagram and fallbacks.                          |
| Maintenance                      | 3             | 2          | A is mostly layout and motion tokens. B must keep stages, labels and fallbacks aligned.                  |

No reader study, field performance run or screen-reader sign-off was done.

## Recommendation

I would recommend **Direction A, the cinematic ownership studio**, as the stronger default after the rejection of the static concepts. It answers the request for cutting-edge, tasteful motion without making a diagram the product. Direction B remains available if Rene wants the ownership path itself to be the memorable surface.

**The choice is Rene’s.** This phase does not select a final direction. The senior-software-engineer title also remains unconfirmed. Phase 04 waits until a direction is chosen.

## What this phase did not do

- No production page, translation, price, legal, title or stack change.
- No package install.
- No Next.js dev, build or start in the working checkout.
- No approval of Phase 02 candidate copy.
- No public use of the current client name.
- No presentation of Python, backend or system design as established delivery.
