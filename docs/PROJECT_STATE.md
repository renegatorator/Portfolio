# Portfolio project state

**30 December 2026 · Pre-release motion restraint · PR pending review**

## Objective and current assignment

Show international product teams what Rene can own over a sustained engagement. Cursor coordinates the project. This pass restrains magnetism and ambient motion before `development` ships to main, after #203.

- Feature branch: `cursor/pre-release-motion-restraint-f801` from `development` at `7f5d4b32d23a87c736824c348ac76943760f4aab`.
- Base for the PR is `development`. Do not merge into `main`.
- Magnetic lean is proximity-only on primary StudioButtons (~140px, ≤2.5px). Theme toggle and secondary CTAs do not chase the cursor.
- Shared studio motion tokens cover magnetic radius/pull and ambient/study durations.
- Ambient orbs, contact rings and capability studies stay, with calmer amplitudes.
- How I work card CTA and rebuilt studies remain.

## Merged redesign

#188 centers the three primary routes on long-term frontend ownership. #202–#203 added ambient field motion, capability studies, contact ring motion, Google site-name signals and the contact-page services CTA. Navigation is Home, Working together and Contact. Experience remains a homepage section.

## Remaining limits and owner checks

Projects stays hidden. Google site-name SERP updates wait on production deploy and recrawl. Preview-host checks, screen-reader speech, NVDA, zoom, forced colors, a Gecko browser, field Core Web Vitals and social-scraper crops were not verified in this pass. Next.js build and Lighthouse in the working checkout stay blocked by credential isolation; isolated preview checks may still run. No deployment was made.

## Next review

Rene reviews the pre-release restraint PR into `development`, then decides whether `development` is ready for main. Check CI before merging. Do not merge, deploy or publish from this handoff.
