# Portfolio project state

**30 December 2026 · Localized copy, metadata and interactions · PR #200 in review**

## Objective and current assignment

Show international product teams what Rene can own over a sustained engagement. Cursor coordinates the project. Rene assigned Codex the follow-up on the existing PR. Rene reviews, merges and separately approves any release.

- [PR #200](https://github.com/renegatorator/Portfolio/pull/200) uses `cursor/natural-sl-de-copy-8732`. This pass started at `ed6f51d2db2fce421bb9560077aad1cac2b88980` after the initial copy and CV flag changes.
- Base is `development` at `8c86209eebab4668c77e874e5841837f5d0ac721`. Production header-asset repair from #197 is already on that base.
- Updated `public/locales` and `public/sitemap.xml`. Home descriptions now match the Senior Software Engineer title in all languages. Preserved historical roles, CVs, client anonymity and written fee agreements. See [positioning](POSITIONING.md) and [decisions D23–30](DECISIONS.md).
- Changed `src/components` and `useContactForm` for accordions, comparison selection, theme, primary actions, timeline, native downloads and confirmed send feedback. A single background pulse settles into scroll-driven motion. Reduced motion keeps the content available. Browsers without intrinsic size transitions keep native disclosure behavior.
- Compared isolated Webpack production builds on loopback in Chrome 159 at 1440px EN dark, 390px SL light, 768px DE dark and 320px DE dark with reduced motion. The German contact CV button clipped its flag despite the document fitting the viewport. The fix and a regression check in `tests/smoke/public-pages.spec.ts` cover component bounds. Verified keyboard, emulated touch, PDF downloads and synthetic send outcomes. No live inquiries. 130 Node and 24 browser tests passed. Local Turbopack was unable to create a Windows junction.

## Merged redesign

#188 centers the three primary routes on long-term frontend ownership. Navigation is Home, Working together and Contact. Experience remains a homepage section. `/services`, legacy inquiry codes, localized redirects and draft restore stay in place. Public prices, duration promises and packages are gone. Fees and scope sit in written agreements. The retry example, technical name lettering, shared title entrances, page-wide pointer and scroll response, finite motion and static alternatives remain.

## Remaining limits and owner checks

Projects stays hidden. Preview-host checks, screen-reader speech, NVDA, zoom, forced colors, a Gecko browser, field Core Web Vitals and social-scraper crops were not verified. IMP-01 confidentiality, IMP-08 public commitments and IMP-09 email/CV identity remain with Rene. No deployment was made.

## Next review

Rene reviews PR #200, especially localized terms and interaction timing on a phone. Check CI before merging. Do not merge, deploy or publish from this handoff.
