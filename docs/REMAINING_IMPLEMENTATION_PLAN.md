# Remaining implementation plan

Updated 29 December 2026 against `development` at `bb95f77`. This is a review of the local application. The public deployment may differ.

## What visitors need to learn

A technical founder or engineering lead should be able to tell what Rene owns, see a concrete engineering decision and reach him about a long-term engagement. Make ongoing product work the shortest route. Keep engineering examples easy to inspect and invite a conversation about the team.

## Where the previous plan ended

| Phase | Evidence on development                                        | Status                                                                                          |
| ----- | -------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| 00–01 | Owner agreement and #179, project record and baseline audit    | Established the baseline. Measurements describe the previous build.                             |
| 02    | #180, content strategy. #181, inquiry journey repairs          | Strategy and first set of fixes merged. Check approved messaging on the redesigned pages in 07. |
| 03    | #182, visual direction                                         | Cinematic ownership studio selected.                                                            |
| 04    | #183, architecture                                             | Keep the current Pages Router, React, MUI, Emotion and SCSS stack.                              |
| 05–06 | #184 and #185, foundation and studio homepage                  | Merged. Review the rendered result as a whole in 07.                                            |
| 07    | #186, Motion and card polish. #187, compact first-visit notice | Partial. Neither change establishes that the complete journey passed review.                    |
| 08    | No release evidence in the reviewed base                       | Pending acceptance of 07 and a separate release decision.                                       |

## Phase 07 — Design and journey review

Work on `feat/P7/interactive-portfolio`, targeting `development`. Keep the existing portrait, warm gold palette and light and dark themes. All customer-facing changes must work in English, Slovenian and German.

| Area                   | Finding at the baseline                                                                                                                                              | Proposed change and how to review it                                                                                                                                                                                                                                                     |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| First impression       | The name, portrait framing and bold copy competed for attention. The role was easy to miss.                                                                          | Pair custom geometric surname lettering with the first name, put the approved role and message next to the portrait and keep the main contact action reachable on first visit. Read it on a phone with the cookie notice open.                                                           |
| Art direction          | Nested frames made the portrait feel like another panel. The capability cards were hard to distinguish at a glance.                                                  | Use circuit traces and independently rotating dials around the portrait and distinct line illustrations for the capabilities. Check the static rendering first. Pointer and scroll depth may enhance it without moving text or intercepting controls.                                    |
| Credibility            | The facts sat apart from the introduction. The double-click simulation did not show how to verify the behavior.                                                      | Group the facts under the introduction, link to Experience from Working together and link the simulated example to the site's retry tests. Ensure the wording distinguishes the simulation from the tested code and makes no delivery guarantee.                                         |
| Services               | Three review controls pointed assistive technology to the same details. The ongoing engagement needed a clearer lead.                                                | Replace the catalog with collaboration examples. Each example must control its own named panel. Check open, close, selection changes and inquiry context by keyboard and touch.                                                                                                          |
| Contact and navigation | Experience is a homepage section and should not look like a separate route. In the first revision the theme button covered the German contact link at tablet widths. | Check desktop and mobile links, focus after navigation, contact intent, visible labels, validation and recovery with synthetic input. Never send a real inquiry during local checks.                                                                                                     |
| Site identity          | Shared metadata and previews needed to agree with the new role. Explicit English URLs returned duplicate pages.                                                      | Check the single redirect from `/en/contact?service=team`, title, canonical URL, language alternatives and social preview on all public pages. Keep unrelated policy text, historical job titles and CV files intact. Verify the hidden projects route through the actual routing layer. |

### Feedback on the first revision

Rene wanted technical lettering and artwork, motion controlled across the page, and higher-level skills. Verify the surname and descender at small sizes, test pointer movement over the header while the illustrations are visible, and scroll on a touch device. Keep all text stationary. Switching to reduced motion must stop the effects. Check the concrete examples of design systems, data visualization and test coverage beside About in each language.

### Pre-merge revision · 29 December 2026

1. Limit desktop and mobile primary navigation to pages. Keep the Experience section accessible from the collaboration page and existing bookmarks.
2. Replace the sales catalog at /services with “Working together”. Describe the role, give concrete examples of technical decisions and point to relevant experience. Retain the interactive illustrations and reduced-motion behavior.
3. Align Home, Contact, inquiry choices, translated metadata and structured data. Remove displayed fee schedules, product tiers, duration estimates and AI surcharges. Preserve existing inbound inquiry codes and typed drafts.
4. Update the approved scope and fee wording in Terms in English, German and Slovenian. Compare unrelated legal sections against the base.
5. Check every locale in both themes, keyboard and phone navigation, older contact links, reduced motion and rendered markup. Verify no published offers remain. Stop for Rene's review before merge.

### Shared page entrances · 29 December 2026

Use one heading component on all three primary routes. Keep the name lettering, reserve the same space before and after the animation and limit travel on longer translations. Sequence supporting text and artwork, keep controls usable immediately and let decorative movement settle. Test normal and reduced motion, narrow translations, navigation between pages and keyboard focus. Preserve a static rendering without browser support.

### Implementation choice

Use the existing Motion dependency for existing transitions and SVG plus CSS perspective for the portrait. A small change in viewpoint supplies the desired depth. The scene can be still when nobody is interacting with it. Keep the portrait readable without motion, on touch devices and in forced colors. Consider a 3D engine only if a future design needs capabilities that justify its download, runtime cost and maintenance.

### Evidence required to close 07

- Compare matched before and after images for Home, Working together and Contact. Cover first and returning visits, light and dark, and all three locales. Check the policy pages for regressions in shared navigation and metadata.
- Inspect 320, 390, 768 and 1440 pixel widths, plus transitions around the navigation breakpoint. Check reflow, one main heading, images, text wrapping, open overlays and the inquiry action. Confirm that keyboard focus remains visible.
- Exercise the experience link across routes, each example panel, the double-click comparison and the contact path with synthetic data. Test reduced motion and standard motion. Record automated accessibility findings separately from manual inspection.
- Run formatting, lint, type checks, the Node suite, a production build and browser tests in an isolated environment. Record any substituted or skipped checks. A static-page harness cannot verify server behavior, redirects or optimized image delivery.
- Compare production performance against the existing baseline under equivalent conditions. Record browser and device settings, repeated runs, medians, layout stability and any regressions. Avoid claiming performance gains from local screenshots.
- Review the diff, previews and checks in a feature PR into `development`. Rene decides whether the design and copy meet the goal and merges the PR. Resolve material failures before closing 07.

### Decisions that remain with Rene

- Review confidentiality of the assets and history (IMP-01), public commitments, providers, reply window and terms (IMP-08), and identity across CVs, email and page titles (IMP-09). The website title is approved. The existing CVs remain a separate decision.
- Keep the client anonymous. Any further disclosure or narrative from Phase 02 still needs approval (D09). Python, backend and system design remain developing skills.
- Keep the existing address and all non-commercial legal terms intact. D27–28 authorize the collaboration and pricing revision.

### Evidence on 29 December

The isolated production build and 22 Chromium smoke cases passed. The review covered 144 page states and 72 axe scans. See [project state](PROJECT_STATE.md) for conditions and remaining limits. Prioritize manual contrast and keyboard review, a second browser and comparable performance measurements before closing this phase. Keep release approval separate from design approval.

## Phase 08 — Release preparation

Begin after Rene accepts 07 and confirms the merge. Verify the merged SHA and CI, then check an approved preview against the reviewed pages. Confirm locale routes, the projects redirect, the versioned preview image, sitemap, robots, consent and the contact journey. Keep live mail, rate limits and infrastructure checks under Rene's control.

Record the candidate SHA, previous known-good deployment, verification results and any open risks. Prepare rollback to that known-good deployment if routing, contact or rendering breaks. Rene authorizes publication separately. After a release, verify public routes and previews before marking 08 complete.
