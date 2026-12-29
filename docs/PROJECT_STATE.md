# Portfolio project state

**29 December 2026 · Phase 07 evidence in review · Merged redesign on `development`**

## Objective and current assignment

Show international product teams what Rene can own over a sustained engagement. Cursor is the coordinator and the current editor. Rene reviews, merges and separately approves any release.

- `development` is at squash merge `87ae413f1057f0e25c62c0c6ea7cdd26285648fa` (#188). The pull-request head was `0f7bb14103ce201323a3a4754a629e3f7158c4ab` on `feat/P7/interactive-portfolio`. Both commits share tree `a03593ea7fca04ef0c802736e43a71b51145b956`. GitHub recorded the merge at 02:37 Europe/Ljubljana.
- [Remaining plan](REMAINING_IMPLEMENTATION_PLAN.md) records the Phase 07 evidence gathered after that merge. Phase 08 stays closed until Rene accepts Phase 07.
- See [positioning](POSITIONING.md), [decisions D23–29](DECISIONS.md), [improvement register](IMPROVEMENT_REGISTER.md), [content strategy](PHASE_02_CONTENT_STRATEGY.md) and [operating guide](../AGENTS.md). The approved website title is Senior Software Engineer · Independent Consultant. Historical job titles, CV files, client anonymity and written fee agreements stay unchanged.

## Merged redesign

#188 centers the three primary routes on long-term frontend ownership. Navigation is Home, Working together and Contact. Experience remains a homepage section. `/services`, legacy inquiry codes, localized redirects and draft restore stay in place. Public prices, duration promises and packages are gone. Fees and scope sit in written agreements. The retry example, technical name lettering, shared title entrances, page-wide pointer and scroll response, finite motion and static alternatives remain.

## Verification after the merge

- CI `lint-and-typecheck` succeeded on both the pull-request head and the merge commit, including 125 Node tests and the production build. Local Node 24.24.0 passed `npm test` (125), `tsc` and Prettier. Checkout ESLint still reports gitignored `tmp/` scripts; tracked source had warnings only.
- An allowlisted copy in `%TEMP%\portfolio-phase-07-gaps` reused installed dependencies, contained no secret-named files and built 30 pages with Webpack. The isolated server bound to `127.0.0.1:4187`. Isolated `GET /api/recaptcha/site-key` returned 500. Contact sends were aborted. No install, credential or live inquiry was used. Next.js was not started in the repository checkout.
- Playwright Chromium passed all 22 smoke cases against that server. Chrome 159 and Edge 159 loaded the three primary routes without overflow. Firefox is not installed on this machine.
- A 72-state matrix covered Home, Working together and Contact at 390×844 and 1440×900, dark and light, EN/SL/DE, first and returning visits. No document overflow and one `h1` in every state. First-visit home kept the contact action in view. Rechecks confirmed the cookie notice on first visit and its absence after a remembered choice. Phone menu, decision panels, experience anchors, legacy `health-check` preselection and draft restore worked with synthetic input.
- Keyboard checks found a visible skip link, 3px focus rings on the sampled header and page controls, and a usable contact form during the title entrance. The language control showed a focused border rather than the studio 3px ring. Reduced motion on first paint and after toggling it while the portrait was moving reset offsets and stopped title animation.
- Pixel samples of headings, the role line and the name field over layered studio grounds stayed above 4.5:1 in both themes. This is sampled inspection, not an axe result and not a full manual contrast audit of every illustration.
- Isolated HTTP medians of three runs, dark theme, acknowledged notice, EN: desktop Home LCP 260 ms / CLS 0.035; mobile Home with 4× CPU LCP 420 ms / CLS 0.00002. Phase 01 figures used a different interception harness and the previous build, so they are not a matched comparison. The live site still serves the previous Senior Frontend Engineer title and `/social/rene-krajnc-v2.jpg`.

## Remaining limits and owner checks

Screen-reader speech, NVDA, zoom, forced colors, a Gecko browser, field Core Web Vitals, social-scraper crops and preview-host redirects were not verified. IMP-01 confidentiality, IMP-08 public commitments and IMP-09 email/CV identity remain with Rene. Privacy descriptions and some experience lines still say Senior Frontend Engineer or “several” applications. Those wording choices need owner review. No deployment was made.

## Next review

Rene reviews this evidence record and decides whether Phase 07 can close. Confirm IMP-01, IMP-08 and IMP-09 before any release. Do not start Phase 08, merge, deploy or publish from this handoff.
