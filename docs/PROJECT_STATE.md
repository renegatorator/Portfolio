# Portfolio project state

**31 December 2026 · Fix engineering-decision sketch i18n · #208 open**

## Objective and current assignment

Show international product teams what Rene can own over a sustained engagement. Cursor coordinates the project. This pass stops the Engineering decisions form illustration from rendering raw `services.sketch.*` key paths.

- Feature branch: `cursor/fix-sketch-i18n-f801` from `development` at `894851c07fb139824fbb6d318e96ab859b9bf186`.
- Open PR: [#208](https://github.com/renegatorator/Portfolio/pull/208) into `development`. Do not merge into `main`.
- Leave `#207` (column outline) as-is.
- ReviewSketch now resolves sketch copy itself from a shared key list. CI fails if any EN/SL/DE sketch string is missing or equals its key path.

## Merged redesign

#188 centers the three primary routes on long-term frontend ownership. #202–#205 added alive motion, restrained it, restored viewport magnetism, cut first-visit CLS, and generalised About me AI/language copy. Navigation is Home, Working together and Contact. Experience remains a homepage section.

## Remaining limits and owner checks

Projects stays hidden. Google site-name SERP updates wait on production deploy and recrawl. Preview-host checks, screen-reader speech, NVDA, zoom, forced colors, a Gecko browser, field Core Web Vitals and social-scraper crops were not verified in this pass. Next.js build and Lighthouse in the working checkout stay blocked by credential isolation; isolated preview checks may still run. No deployment was made.

## Next review

Rene reviews the sketch i18n PR into `development`, then decides whether `development` is ready for main. Check CI before merging. Do not merge, deploy or publish from this handoff.
