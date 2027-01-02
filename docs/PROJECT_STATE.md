# Portfolio project state

**2 January 2027 — Portfolio 3.1.0 ready for review**

## Objective and current assignment

Rene requested one PR from `feat/portfolio-positioning-and-layout` into `development` at `090de5ff63836a8343b6fd3b5677229714749f1b`. Rene reviews and merges. No production release is part of this assignment.

- Lead with Senior Software Engineer, with frontend ownership in supporting copy. Preserve historical titles. See [positioning](POSITIONING.md) and D31 in [decisions](DECISIONS.md).
- Update the three common locale files, sitemap dates and `src/constants/seo.ts`. The homepage declares Rene Krajnc as its only site name and keeps the existing canonical URL.
- Adjust the hero, card rows, comparison graphic, work history, contact actions, decision illustrations and footer under `src/components`. Keep choices visible and link the experience figure directly to work history. Restore manual access to the cookie notice and return focus to its opener using `src/context/CookieConsentContext.tsx` and the banner.
- Update regression coverage under `tests` and both package manifests. The version changed from 3.0.5 to 3.1.0. There is no npm script named i. Running npm i in offline lockfile-only mode changed only the two version fields in the lockfile.

## Verification

- Isolated allowlist copy on Windows with existing dependencies. TypeScript, formatting, 140 Node tests and all 26 Chromium smoke tests passed. ESLint reported one existing React Hook Form warning in useContactForm. The Next.js webpack production build generated 30 pages with the existing middleware deprecation warning. The default local build encountered a Windows junction restriction.
- Compared before and after at matched widths from 320 to 1440 pixels across EN, SL and DE, both themes, motion and reduced motion. Reviewed the primary routes and spot-checked legal pages. Used local production assets for screenshots. A separate local HTTP run verified redirects, keyboard navigation, cookie focus, metadata, card alignment, illustration bounds and mock inquiries. Emulated touch navigation from experience through preferences and the team inquiry. No real mail was sent.

## Merged redesign

#188 centers the three primary routes on long-term frontend ownership. #202–#208 added alive motion, restrained it, restored viewport magnetism, cut first-visit CLS, generalised About me AI/language copy, removed the load-time main column outline, and hardened engineering-decision sketch i18n. Navigation is Home, Working together and Contact. Experience remains a homepage section.

## Remaining limits and next review

Rene reviews the preview and CI before merging into `development`. Check the 320px German footer, the first services example and the contact path. Live hosting, search results, assistive technology, other browser engines and field performance remain unverified. After a separately approved release, inspect the canonical homepage and request a recrawl if needed. Google controls the displayed site name and timing.
