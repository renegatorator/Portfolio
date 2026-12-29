# Portfolio project state

**29 December 2026 · Natural Slovenian and German copy, CV flag buttons · In review**

## Objective and current assignment

Show international product teams what Rene can own over a sustained engagement. Cursor is the coordinator and the current editor. Rene reviews, merges and separately approves any release.

- Slovenian and German copy on the public pages read as translated English. This change rewrites that copy so it sounds native, keeps English as the source of meaning, and leaves layout unchanged. CV download buttons now show the language as a flag instead of a language code in the visible label. The work is on `cursor/natural-sl-de-copy-8732` and opens a pull request into `development`. Do not merge or deploy from this handoff.
- Base is `development` at `8c86209eebab4668c77e874e5841837f5d0ac721`. Production header-asset repair from #197 is already on that base.
- A second copy pass restored more natural Slovenian and German lines on the first screens, contact, headings, terms and confirmation email. Isolated `next start` at `127.0.0.1:4198` rechecked Slovenian and German home and contact on desktop and a 390px width. CV flags still show. `npm test` passed 130.
- See [positioning](POSITIONING.md), [decisions D23–29](DECISIONS.md), [improvement register](IMPROVEMENT_REGISTER.md), [content strategy](PHASE_02_CONTENT_STRATEGY.md) and [operating guide](../AGENTS.md). The approved website title is Senior Software Engineer · Independent Consultant. Historical job titles, CV files, client anonymity and written fee agreements stay unchanged.

## Merged redesign

#188 centers the three primary routes on long-term frontend ownership. Navigation is Home, Working together and Contact. Experience remains a homepage section. `/services`, legacy inquiry codes, localized redirects and draft restore stay in place. Public prices, duration promises and packages are gone. Fees and scope sit in written agreements. The retry example, technical name lettering, shared title entrances, page-wide pointer and scroll response, finite motion and static alternatives remain.

## Remaining limits and owner checks

Projects stays hidden. Preview-host checks, screen-reader speech, NVDA, zoom, forced colors, a Gecko browser, field Core Web Vitals and social-scraper crops were not verified. IMP-01 confidentiality, IMP-08 public commitments and IMP-09 email/CV identity remain with Rene. No deployment was made.

## Next review

Rene reviews this pull request. Do not merge, deploy or publish from this handoff.
