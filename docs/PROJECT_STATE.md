# Portfolio project state

**30 December 2026 · Viewport magnetism + CLS · PR in progress**

## Objective and current assignment

Show international product teams what Rene can own over a sustained engagement. Cursor coordinates the project. This pass restores viewport-wide magnetic lean on primary CTAs (gutters included) after #204, and cuts the measured mobile CLS from the first-visit cookie notice.

- Feature branch: `cursor/viewport-magnetic-cls-f801` from `development` at `494b361a9ccf3a0e9e2e9e4fac295284062b89ae`.
- Base for the PR is `development`. Do not merge into `main`.
- Primary StudioButtons lean from anywhere in the viewport (~1.5px far, ~5.5px near). Theme toggle and secondary CTAs stay non-magnetic.
- Cookie notice stays in document flow (IMP-02). It SSRs open for first visits and hides pre-paint for returning visitors so CLS stays low (isolated Lighthouse mobile CLS 0.034, was 0.15).

## Merged redesign

#188 centers the three primary routes on long-term frontend ownership. #202–#204 added and then restrained ambient field motion, capability studies, contact ring motion, Google site-name signals and the contact-page services CTA. Navigation is Home, Working together and Contact. Experience remains a homepage section.

## Remaining limits and owner checks

Projects stays hidden. Google site-name SERP updates wait on production deploy and recrawl. Preview-host checks, screen-reader speech, NVDA, zoom, forced colors, a Gecko browser, field Core Web Vitals and social-scraper crops were not verified in this pass. Next.js build and Lighthouse in the working checkout stay blocked by credential isolation; isolated preview checks may still run. No deployment was made.

## Next review

Rene reviews the viewport magnetism and CLS PR into `development`, then decides whether `development` is ready for main. Check CI before merging. Do not merge, deploy or publish from this handoff.
