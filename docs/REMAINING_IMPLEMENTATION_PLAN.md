# Remaining implementation plan

**28 December 2026 · Planning only.** Start with [project state](PROJECT_STATE.md). This sequence follows [decisions](DECISIONS.md) and does not authorize implementation, copy publication, installations, deployment or a visual direction.

## Already merged

- **Phase 00.** Working agreements, positioning facts and privacy boundaries. Accepted by Rene.
- **Phase 01.** Audit, state, register and guide. Merged in #179 at `4350680`.
- **Phase 02.** Content strategy. Merged in #180 at `c4aa062`. Candidate copy is still unapproved.
- **Slice A.** Inquiry-path repairs. Merged in #181 at `5180a32`: first-visit notice placement, explicit topic intent, accessible contact errors and browser coverage.

Local `development` and `origin/development` were both `5180a32eafa57cda0eba6fb0f15751a1d02c2a22` when this plan was written.

## Open owner decisions

These stay with Rene. Listing them grants no implementation authority.

| ID              | Decision                                                     | Needed before                     |
| --------------- | ------------------------------------------------------------ | --------------------------------- |
| Phase 03 choice | Select Direction A, Direction B, or neither                  | Phase 04                          |
| D09             | Disclosure, exact public wording and localized copy          | Slice B and any narrative release |
| D06             | Keep “Services” or test “Working together” at `/services`    | Engagement-page label change      |
| D10             | Prices, currency display and AI-term prominence              | Any commercial change             |
| IMP-01          | Confidentiality disposition for assets and history           | Any public release                |
| IMP-08          | Public commitments, reply window, providers and terms        | Related copy or legal release     |
| IMP-09          | CV titles, dates and public email                            | Recruiter-facing release          |
| D11 / later     | Implementation scope, installations, deployment, publication | Each later phase                  |

Keep current prices, terms, URLs, hidden Projects and the anonymous client until those decisions are recorded.

## Remaining work, in order

### 1. Phase 03 close · owner choice

Rene reviews [the visual directions](PHASE_03_VISUAL_DIRECTIONS.md) and the local comparison images. He records one direction, or asks for another exploration. No production visual work starts from the recommendation alone.

### 2. Slice B · approved narrative on the current layout

Start only after copy approval. Apply approved EN/SL/DE wording, the text retry example and any required heading or metadata companions (IMP-05, IMP-06, IMP-11, IMP-12). Check IMP-08 and IMP-09 for affected statements. Keep current prices, terms and layout unless a later decision says otherwise.

Slice B does not wait for the visual redesign. It does wait for approved copy. Unapproved Phase 02 candidate text stays unpublished.

### 3. Phase 04 · technology decisions after a direction is chosen

Benchmark the existing Next.js, React, MUI, Emotion and SCSS stack against the chosen concept. Compare selective replacement only where a demonstrated constraint fails (D08, IMP-14, IMP-15). Record budgets, migration boundaries and rollback. Do not install packages in this step without separate authorization.

### 4. Phase 05 · design system

Establish accessible primitives, tokens, responsive rules and representative states for the chosen direction. Keep light and dark, keyboard, touch, reduced motion and German length in scope. Do not restore the constellation, gears or Three.js background.

### 5. Phase 06 · implementation

Implement localized journeys and one evidence-backed demonstration in small reviewed changes. Keep the simulation labeled. Keep contact delivery on the current server path. Optional deeper interaction remains IMP-16.

### 6. Phase 07 · verification

Verify accessibility, performance, behavior, SEO, CVs and brand consistency. Use isolated checks and synthetic data. Live infrastructure checks stay with Rene. Resolve release blockers, including IMP-01, IMP-08 and IMP-09 if still open.

### 7. Phase 08 · release

Prepare release notes, rollback and owner checks. Deploy or publish only with separate authorization. Evaluate results before further changes.

## What must not start yet

- Production restyle, new homepage composition or concept implementation.
- Slice B copy changes, while candidate wording is unapproved.
- Phase 04 stack migration or new dependencies.
- Price, legal, CV or public-profile edits.
- Restoring Projects as public proof.
- Restoring the former moving background.
- Deployment, publication or live inquiry tests.

## Suggested next owner action

Review the two directions and the comparison images. Reply with the chosen direction, or with the changes needed before a choice. Slice B remains a separate copy decision.
