# Portfolio project state

**29 December 2026 · Production logo, portrait, favicon, and language menu · Fix in review**

## Objective and current assignment

Show international product teams what Rene can own over a sustained engagement. Cursor is the coordinator and the current editor. Rene reviews, merges and separately approves any release.

- Production Slovenian pages on https://renekrajnc.com still return 200, but the header logo, hero portrait, favicon, and other unprefixed public files 308 to themselves. The language menu also needed a clearer flag-and-label layout. The repair is on `cursor/fix-production-header-assets-4d90` and must land on `development` first. Do not merge, deploy or open a pull request into `master` from this handoff.
- `development` and `master` are both at `388940f6ab82cbf04c6e529d8671d6a02a9453a1` after #195. The English redirect repair from #192 is on both branches. Production still loops `/` and every unprefixed file.
- Cause: #192 moved the public `/en` redirect into `vercel.json` `/en/:path*`. Vercel rewrites default-locale pages and public files onto `/en` before that rule runs, so `/`, `/images/*`, `/favicon.ico` and `/favicon-96.png` bounce back to themselves. Locale-prefixed files such as `/sl/favicon-96.png` still return 200. Isolated `next start` does not apply that Vercel rewrite.
- Isolated after, `127.0.0.1:4193`: `/` 200, `/en` 308 `/`, `/sl` 200, logo and portrait images 200, `/favicon.ico` 200, `/favicon-96.png` 200. The language list shows each flag beside its label, with a 3px focus ring. `npm test` passed 129. Production stays broken until this change is reviewed, merged through `development`, and released.
- See [positioning](POSITIONING.md), [decisions D23–29](DECISIONS.md), [improvement register](IMPROVEMENT_REGISTER.md), [content strategy](PHASE_02_CONTENT_STRATEGY.md) and [operating guide](../AGENTS.md). The approved website title is Senior Software Engineer · Independent Consultant. Historical job titles, CV files, client anonymity and written fee agreements stay unchanged.

## Merged redesign

#188 centers the three primary routes on long-term frontend ownership. Navigation is Home, Working together and Contact. Experience remains a homepage section. `/services`, legacy inquiry codes, localized redirects and draft restore stay in place. Public prices, duration promises and packages are gone. Fees and scope sit in written agreements. The retry example, technical name lettering, shared title entrances, page-wide pointer and scroll response, finite motion and static alternatives remain.

## Remaining limits and owner checks

The Vercel rewrite itself cannot be reproduced with isolated `next start`. Preview-host checks, screen-reader speech, NVDA, zoom, forced colors, a Gecko browser, field Core Web Vitals and social-scraper crops were not verified. IMP-01 confidentiality, IMP-08 public commitments and IMP-09 email/CV identity remain with Rene. No deployment was made.

## Next review

Rene reviews this pull request. Do not merge, deploy or publish from this handoff.
