# Phase 03 · Visual directions

**28 December 2026 · Exploration only · No direction is approved.** Start with [project state](PROJECT_STATE.md). Use [positioning](POSITIONING.md), [decisions](DECISIONS.md), [Phase 02](PHASE_02_CONTENT_STRATEGY.md) and [IMP-13](IMPROVEMENT_REGISTER.md). This document does not approve a visual direction, copy, prices, legal terms, architecture or implementation.

Application revision inspected: `5180a32` on `development`, after the inquiry-path merge in #181. Concepts used current public English copy. Candidate Phase 02 wording is shown only where marked unapproved. The current client stays anonymous. No clients, metrics or testimonials were invented.

Comparison images were generated locally in ignored `tmp/phase-03/`. They are not committed. Desktop captures are 1440 × 900. Mobile captures are 390 × 844. Both themes were captured. Reduced motion was on. These are static HTML concepts, not the production Next.js site.

## What was compared

Two directions were explored. A third was not added. A hybrid would mix the two starting points before Rene has chosen either one.

| Direction                                       | Intent                                                                                                   | First screen                                                                    |
| ----------------------------------------------- | -------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| **A · Premium editorial engineering portfolio** | Senior reading rhythm. Identity, portrait and a written decision. Interaction is optional.               | Large name, current headline, portrait plate, team action, then numbered notes. |
| **B · Interactive engineering experience**      | The homepage itself is an inspectable failure-and-fix surface. The same story remains available as text. | Split identity panel and a labeled simulation with scenario controls.           |

Both keep the current title, portrait, team inquiry, Services path, hidden Projects decision and current public sentences, including “I lead frontend development for complex web applications.” Neither restores the constellation, gears or Three.js background.

Unapproved Phase 02 candidate, not used as either concept headline: “I take responsibility for the frontend of an existing product, and I keep features moving while the system improves.”

## Direction A · Premium editorial engineering portfolio

Paper ground, serif display type, numbered sections and a large portrait. The current Interface Lab copy appears as a written note labeled “Simulated examples.” A reader can finish the first task without operating a widget.

**Desktop.** Name, title, current headline and portrait share the first screen. The primary action stays visible. The decision note sits below the three current capability headings.

**Mobile.** Name, headline and “Discuss working together” appear before the portrait. German length was not reflowed in this pass; that remains a later check if this direction is chosen.

**Strength.** Seniority, calm first impression and a short path to contact.

**Cost.** Less memorable than an operable example. The proof is a note, so a hurried reader can skip it.

## Direction B · Interactive engineering experience

A darker instrument layout places identity on the left and the current simulation on the right. Scenario buttons, Replay, Before/After and a written “How the fix works” line stay on the first desktop screen. The simulation remains labeled. The concept also states that the current contact implementation uses a different identity model.

**Desktop.** A CTO can operate Double click, Lost connection or Slow search without leaving Home. The team action stays in the identity panel.

**Mobile.** Identity and the team action come first. The simulation title peeks into the first screen; the controls sit on the next scroll. That preserves contact, and it also means the distinctive interaction is not fully visible at 390 × 844 without scrolling.

**Strength.** Memorability and inspectable evidence.

**Cost.** Higher implementation and maintenance load. The lab can compete with the inquiry path. The current simulation still describes a stable operation ID, which is not the contact identity model.

## Comparison

Scores are judgments from the concept captures and the current public task, not visitor tests. 5 is stronger for this portfolio’s hiring goal.

| Criterion                        | A · Editorial | B · Interactive | Note                                                                                                                                         |
| -------------------------------- | ------------- | --------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Professional seniority           | 5             | 4               | A reads as a senior personal practice. B reads as a product demo with a person attached.                                                     |
| First impression                 | 5             | 4               | A puts name, title, portrait and action in one calm field. B splits attention immediately.                                                   |
| Trust                            | 4             | 4               | Both keep the anonymous client, portrait and current claims. B’s simulation can be mistaken for production unless the label stays prominent. |
| Memorability                     | 3             | 5               | B is easier to recall. A relies on type, portrait and restraint.                                                                             |
| Clarity of engineering ownership | 4             | 4               | Both still use current “I lead…” copy. Neither yet has approved handover wording.                                                            |
| Quality of supporting evidence   | 3             | 4               | B lets a reader operate the current simulation. Neither concept yet publishes the retry-test write-up, which still needs copy approval.      |
| Conversion journey               | 5             | 4               | A keeps one obvious team action. B keeps the action, with a competing panel.                                                                 |
| Mobile                           | 4             | 3               | A keeps action then portrait. B pushes the distinctive lab below the first screen.                                                           |
| Desktop                          | 5             | 4               | A uses width for portrait and reading. B uses width for the split lab.                                                                       |
| Accessibility                    | 4             | 3               | A is ordinary document order. B needs keyboard, live-region, reduced-motion and static-text parity for every scenario.                       |
| Performance                      | 5             | 3               | A is type, portrait and CSS. B adds interaction state and more first-screen UI.                                                              |
| Implementation complexity        | 4             | 2               | A can stay close to current sections. B needs a durable lab, static fallback and tests.                                                      |
| Maintenance                      | 4             | 2               | A is mostly layout and copy. B must keep scenarios, labels and the simulation/implementation distinction aligned.                            |

No reader study, field performance run or screen-reader sign-off was done. Light and dark concept captures exist for both directions. Production pages were not changed.

## Recommendation

I would recommend **Direction A, the premium editorial engineering portfolio**, as the stronger default for this site’s current goal: help a founder, CTO or recruiter judge sustained frontend ownership and start a team conversation.

Reasons:

- The first screen stays about Rene, the title, the portrait and the inquiry.
- Seniority comes from hierarchy and evidence, not from operating a demo.
- Mobile, accessibility, performance and maintenance stay closer to the current stack.
- The current simulation can remain a labeled section lower on Home. A later interactive rebuild is still IMP-16, after the text evidence exists.

Direction B remains a serious alternative if Rene wants the homepage to be remembered as an engineering instrument. If he chooses B, the simulation must stay optional, labeled, keyboard-operable and secondary to contact, and the identity-model difference must stay visible in text.

**The choice is Rene’s.** This phase does not select a final direction. Phase 04 technology decisions wait until that choice is recorded.

## What this phase did not do

- No production page, translation, price, legal or stack change.
- No package install.
- No Next.js dev, build or start in the working checkout.
- No approval of Phase 02 candidate copy.
- No public use of the current client name.
