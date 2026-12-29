# Remaining implementation plan

Updated 29 December 2026 against `development` at `87ae413` (#188). The public deployment still differs from this branch.

## What visitors need to learn

A technical founder or engineering lead should be able to tell what Rene owns, see a concrete engineering decision and reach him about a long-term engagement. Make ongoing product work the shortest route. Keep engineering examples easy to inspect and invite a conversation about the team.

## Where the previous plan ended

| Phase | Evidence on development                                       | Status                                                                             |
| ----- | ------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| 00–01 | Owner agreement and #179, project record and baseline audit   | Established the baseline. Measurements describe the previous build.                |
| 02    | #180, content strategy. #181, inquiry journey repairs         | Strategy and first set of fixes merged.                                            |
| 03    | #182, visual direction                                        | Cinematic ownership studio selected.                                               |
| 04    | #183, architecture                                            | Keep the current Pages Router, React, MUI, Emotion and SCSS stack.                 |
| 05–06 | #184 and #185, foundation and studio homepage                 | Merged.                                                                            |
| 07    | #186 polish, #187 first-visit notice, #188 ownership redesign | Merged. Post-merge evidence is recorded below. Owner acceptance is still required. |
| 08    | No release evidence                                           | Pending acceptance of 07 and a separate release decision.                          |

## Phase 07 — Design and journey review

#188 is on `development`. Keep the approved Senior Software Engineer · Independent Consultant title, client anonymity and EN/SL/DE copy. Navigation stays Home, Working together and Contact. Experience stays a homepage section. Do not restore public prices.

### Evidence gathered after the merge

- Squash merge `87ae413` matches the #188 head tree. CI passed on the head and the merge commit.
- Isolated Webpack production build, 125 Node tests, TypeScript, Prettier and 22 Chromium smoke cases passed. Checkout lint still sees gitignored `tmp/` scripts.
- Chrome and Edge loaded the three primary routes. Firefox was unavailable.
- 72 states covered the three primary routes, phone and desktop, both themes, three locales, first and returning visits. Keyboard, touch, reduced motion, contact preselection and draft restore were exercised with synthetic data.
- Isolated redirects: `/en/contact?service=team` → 308 `/contact?service=team`; `/projects` → 307 `/#experience`; sitemap has 18 URLs and no Projects; sharing image is `/social/rene-krajnc-v3.jpg`.
- Performance medians were collected on the isolated HTTP server. They are not field data and not a matched repeat of the Phase 01 interception baseline.
- The live site still serves the previous title, `/en` as 200, and `rene-krajnc-v2.jpg`. That is a deployment gap, not a `development` routing result.

### Still open before closing 07

- Rene’s acceptance of the rendered design and copy.
- Screen-reader speech, zoom, forced colors and a Gecko browser.
- Owner decisions IMP-01, IMP-08 and IMP-09.
- Privacy and experience wording that still uses the earlier frontend title or “several” applications, if Rene wants those aligned.
- Preview-host verification of redirects after a later release candidate exists.

### Decisions that remain with Rene

- Review confidentiality of the assets and history (IMP-01), public commitments, providers, reply window and terms (IMP-08), and identity across CVs, email and page titles (IMP-09). The website title is approved. The existing CVs remain a separate decision.
- Keep the client anonymous. Any further disclosure or narrative from Phase 02 still needs approval (D09). Python, backend and system design remain developing skills.
- Keep the existing address and all non-commercial legal terms intact. D27–28 authorize the collaboration and pricing revision.

## Phase 08 — Release preparation

Begin after Rene accepts 07 and confirms the merge. Verify the merged SHA and CI, then check an approved preview against the reviewed pages. Confirm locale routes, the projects redirect, the versioned preview image, sitemap, robots, consent and the contact journey. Keep live mail, rate limits and infrastructure checks under Rene's control.

Record the candidate SHA, previous known-good deployment, verification results and any open risks. Prepare rollback to that known-good deployment if routing, contact or rendering breaks. Rene authorizes publication separately. After a release, verify public routes and previews before marking 08 complete.
