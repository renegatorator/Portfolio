# Portfolio project state

**31 December 2026 · Fix load-time main column outline · PR in progress**

## Objective and current assignment

Show international product teams what Rene can own over a sustained engagement. Cursor coordinates the project. This pass removes the bright gold vertical rails that appear around the centred content column on load/refresh for returning visitors.

- Feature branch: `cursor/fix-column-outline-f801` from `development` at `894851c07fb139824fbb6d318e96ab859b9bf186`.
- Base for the PR is `development`. Do not merge into `main`.
- Root cause: cookie-notice hydration closed the SSR-open banner for returning visitors and focused `#main`, and `#main:focus-visible` drew a full-column studio outline.
- Fix: restore focus only after Accept, and suppress the `#main` outline while keeping control focus rings and skip-link targeting.

## Merged redesign

#188 centers the three primary routes on long-term frontend ownership. #202–#205 added alive motion, restrained it, restored viewport magnetism, cut first-visit CLS, and generalised About me AI/language copy. Navigation is Home, Working together and Contact. Experience remains a homepage section.

## Remaining limits and owner checks

Projects stays hidden. Google site-name SERP updates wait on production deploy and recrawl. Preview-host checks, screen-reader speech, NVDA, zoom, forced colors, a Gecko browser, field Core Web Vitals and social-scraper crops were not verified in this pass. Next.js build and Lighthouse in the working checkout stay blocked by credential isolation; isolated preview checks may still run. No deployment was made.

## Next review

Rene reviews the column-outline fix PR into `development`, then decides whether `development` is ready for main. Check CI before merging. Do not merge, deploy or publish from this handoff.
