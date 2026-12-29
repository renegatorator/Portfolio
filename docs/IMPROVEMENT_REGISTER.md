# Portfolio improvement register

**2026-12-28 · Baseline `6bf055c` · Slice A results appended.** [Audit](PHASE_01_AUDIT.md) supplies the evidence and conditions. [Decisions](DECISIONS.md) controls approvals. [Phase 02](PHASE_02_CONTENT_STRATEGY.md) records the content recommendation. Preserve IDs and append results when verified. Listing an item grants no implementation or publication authority.

**Priorities.** P0 means potential confidentiality exposure requiring immediate review. P1 covers inquiry defects, high-value positioning and release checks. P2 supports the next design or engineering decision. P3 is optional. Deferred work needs a new justification. Estimates are focused engineering or editorial hours, including scoped checks, excluding external review, waiting and translation sign-off. Overlapping items should be estimated together.

## Phase 07 review · 29 December 2026

The entries below describe the audit baseline. See the [remaining plan](REMAINING_IMPLEMENTATION_PLAN.md) and [project state](PROJECT_STATE.md) for the current review.

- **IMP-02–04 and IMP-07.** #181 repaired the inquiry path and #187 reduced first-visit obstruction. Keep Experience in page content. Check page-only navigation, example disclosures and inquiry context together.
- **IMP-05–06, IMP-09, IMP-11–13 and IMP-16.** The current change applies the approved role, introduction, linked retry example and social preview. The example is still a simulation. Verify the CV and public email separately.
- **IMP-14–15.** Studio foundations, homepage and Motion are on the base in #184–186. Measure performance under comparable conditions before drawing conclusions about the new artwork.
- **Still open.** Confidentiality and public commitments require owner review (IMP-01 and IMP-08). Dormant code and technology specialization stay outside this change (IMP-17 and IMP-18).
- **IMP-10.** D27–28 replace the published pricing catalog with a collaboration page, update Terms and remove priced structured data. Older links retain the contact intent.

## Review and early release candidates

### IMP-01 · P0 · Confidentiality · Before publication · 0.5–1.5 h for triage

- **Evidence and impact.** The asset inventory raised a disclosure question. Authorization and public discoverability remain unresolved. Protect confidentiality during review.
- **Action and dependencies.** Privately reconcile asset inventory, references, tests, history and any deployed copies with Rene's disclosure policy. Avoid exposing identifiers in review material. Removal, history edits and release require separate scope.
- **Risk and acceptance.** Deletion can break assets or leave cached copies. Rene confirms permission or a remediation plan. Resolve any unauthorized exposure before release and record only the disposition publicly.

### IMP-02 · P1 · First-visit navigation · Before early release · 3–6 h

- **Evidence and impact.** The 320 px notice covers the focused hero action in all languages. The tablet Send button can also disappear behind it. Keyboard users can lose their position.
- **Action and dependencies.** Prefer in-flow placement or reserve sufficient space. Clarify acknowledgment and the footer label with the owner. Preserve existing behavior of scripts and storage.
- **Risk and acceptance.** Avoid layout jumps, new focus traps and misleading consent controls. From clean storage and on reopen, tab forward and back in both themes and three locales at 320, 390, 768 and 1440, including zoom and touch. All focused controls, dismissal and focus return remain visible and usable.
- **Slice A result · 2026-12-28.** The notice now sits in document flow under the header as an opaque card. Isolated Chromium checks at 320, 390, 768 and 1440, three locales and both themes found the introduction and primary action visible on first visit, and the focused hero action, first contact field and Send control unobscured. On widths up to 480 px the hero action sits above the support paragraph so it stays in the first viewport. Dismissal returns focus to main, and reopening from the footer returns focus to that control. Consent storage and the single acknowledgment action are unchanged. Zoom, touch and assistive-technology sign-off remain owner-side.

### IMP-03 · P1 · Contact intent · Before early release · 2–5 h

- **Evidence and impact.** Contact → Services → Health Check can leave an empty or team topic, hide the website input or rewrite the URL. A visitor can prepare the wrong inquiry.
- **Action and dependencies.** Give valid explicit intent precedence in [form state](../src/utils/hooks/useContactForm.ts). Preserve compatible unsent fields. Define ordinary return, intentional topic change, invalid query and success behavior.
- **Risk and acceptance.** Avoid lost work, stale hidden values and navigation loops. Cover fresh, pristine, edited, back/forward and locale changes. Assert URL, selection, prompt, conditional field and synthetic payload agree. Plain returns restore an appropriate draft. No live sends.
- **Slice A result · 2026-12-28.** A valid `?service=` topic now wins over a restored in-tab draft and keeps typed name, email and message. A compatible website value stays when the winning topic still asks for one. An invalid or missing query leaves the draft topic unchanged. Isolated smoke coverage restored an edited draft on a plain Contact return and applied Health Check after Services. Locale remounts reuse the same restore helper. No live sends.

### IMP-04 · P1 · Accessible contact · Early release · 1.5–3 h

- **Evidence and impact.** The message field lacks a linked error, alerts repeat punctuation and the dark placeholder measures 3.56:1. Visitors may miss instructions or fail to recover.
- **Action and dependencies.** Associate hint and error, normalize alert text, set theme-aware placeholder colors. Exercise the same synthetic tests as IMP-03.
- **Risk and acceptance.** Prevent duplicate announcements. Confirm name, email, optional website and message errors, first-invalid focus, correction and failed CAPTCHA with keyboard and assistive technology. Normal placeholder text reaches 4.5:1 or better in both themes.
- **Slice A result · 2026-12-28.** The message field now points at both the hint and the error. The summary alert joins the existing sentences once and no longer appends a second period. Placeholder color uses `--text-secondary` at full opacity: 9.89:1 on light `#ffffff` and 12.05:1 on dark `#122033`. Isolated empty submit focused the name field and kept the send count at zero. After the empty fields were filled, the field errors cleared. Screen-reader sign-off remains owner-side.

### IMP-05 · P1 · Professional narrative · Phase 02 then early release · 2–4 h after copy approval

- **Evidence and impact.** The hero repeats ownership and stack. Shared decisions and visualization work sit in experience. Repeated ticket and unsourced audience claims dilute seniority. Phase 02 drafted candidate copy. It is unapproved.
- **Action and dependencies.** Keep the title and dated tenure. Bring one concrete decision and its user consequence forward. Show collaboration, testing and incremental delivery. Use approved facts only, with D09 clearance. Prefer the Phase 02 homepage order.
- **Risk and acceptance.** Avoid implying people management, client scale or backend seniority. All three languages communicate what a team can hand over, one defensible example, its limit and a direct team inquiry. No new terms.

### IMP-06 · P1 · Demonstrable engineering judgment · Phase 02 then early release · 2–3 h for a text example

- **Evidence and impact.** The illustration of duplicate requests and the implementation use different identity models. The lab describes a stable operation ID. `createContactFingerprints` hashes normalized content. Readers cannot easily distinguish simulation from verified behavior. Phase 02 selected this retry path as the public demonstration.
- **Action and dependencies.** Beside the story link one safe test and explain the controlled failure, chosen approach, rejected shortcut and limitation. Depends on IMP-01 and IMP-05. Keep deeper interaction for IMP-16.
- **Risk and acceptance.** No sensitive operational detail or absolute reliability promise. A reviewer can reproduce the bounded claim with synthetic tests. A reader can see the conclusion without playing the simulation. Do not claim a production outcome.

### IMP-07 · P1 · Regression coverage · Alongside IMP-02–04 · 3–6 h

- **Evidence and impact.** Passing Node checks exclude legacy canvas assertions. Smoke expects a different hero URL and CAPTCHA state. Seeded storage misses first-visit overlap. A green check can mask a broken journey.
- **Action and dependencies.** Align supported browser expectations with current product decisions. Add unseeded and returning paths. Isolate fakes. Use existing tooling without install side effects or seek explicit installation approval.
- **Risk and acceptance.** Preserve security coverage and useful historical checks. Reproduce the two defects before fixes and pass afterward. Assert current URL semantics, invalid submit without forced enablement and zero real sends. Document exactly which suites CI executes.
- **Slice A result · 2026-12-28.** CI still runs lint, Prettier, types, `npm test` and build. It does not run `test:smoke` or `test:browser`. The isolated smoke suite now covers an unseeded notice path, Health Check intent, the current `/contact?service=team` hero URL, invalid submit without forced enablement, and zero `/api/contact/send` calls. Terms heading expectations read `terms.json`.

### IMP-08 · P1 · Public commitments · Owner review before relevant release · 1–3 h to reconcile

- **Evidence and impact.** Privacy references abuse storage outside its provider list. Terms source flags review and payment questions. AI defaults, review supplements and response commitments span pages. Inconsistent promises erode trust.
- **Action and dependencies.** Prepare an owner checklist covering providers, notice, access, fees, payment, timing, AI policy and actual workflow. Obtain appropriate review and D10 approval for changes.
- **Risk and acceptance.** No unilateral policy edits. Owner records the disposition of discrepancies. Verify approved language against all locales, Services, Contact, schema and terms before a related release.

### IMP-09 · P1 · Identity and CV · Phase 02 and pre-release · 1–3 h for checks

- **Evidence and impact.** Previous-role scope and email differ between site and PDFs. The README profile path differs from the site. Recruiters must reconcile versions.
- **Action and dependencies.** Confirm historical title, dates, preferred address and profile with Rene. Keep localized CVs and HTML experience accessible. Any PDF revision or profile edit is separate.
- **Risk and acceptance.** Preserve accurate overlap and avoid broken downloads. Verify equivalent approved facts, three correct files, links, tags, extraction and reading order. Record any intentionally distinct aliases.

## Design and engineering priorities

### IMP-10 · P2 · Engagements and pricing · Phase 02 comparison · 2–4 h

- **Evidence and impact.** Reviews have richer detail than sustained work. The German Services page reaches 9,306 px at 320. Fees may qualify leads or divert attention. No conversion effect is proven. Phase 02 compared retaining Services, renaming to Working together, reducing review prominence and moving prices into proposals.
- **Action and dependencies.** Prefer a team-first journey on the existing Services URL, with Working together as the visible name pending D06. Keep current prices and AI terms pending D10. Preserve review access. Test the shared detail panel with a screen reader.
- **Risk and acceptance.** Keep review findability, canonical URLs, selected currency and inquiry mapping. Both routes have a clear next action. Review changes announce the correct context. Any fee decision accounts for every linked surface.

### IMP-11 · P2 · Semantics and localization · Early companion if scoped · 1–2 h

- **Evidence and impact.** Twelve home scans report a skipped heading. One reduced-motion status ends in stray punctuation. Locales emphasize leadership differently. Skimming and announcements may suffer.
- **Action and dependencies.** Restore heading hierarchy independently of styles, fix status generation, review role and control language with IMP-05.
- **Risk and acceptance.** Preserve visual hierarchy and natural grammar. Check all three scenarios by keyboard with normal and reduced motion. Verify the heading outline and spoken output in EN, SL and DE.

### IMP-12 · P2 · Search and sharing · With content changes · 2–4 h

- **Evidence and impact.** The current head and localized sitemap align. One older search result uses a previous title. The shared card emphasizes stack and title. Different surfaces may set different expectations.
- **Action and dependencies.** Align description, Person, profile and offer data with IMP-05 and D10. Preserve canonical paths, locale alternates and hidden Projects. Validate on a permitted public build.
- **Risk and acceptance.** Avoid redirect churn or promises about ranking. Check all 18 destinations, language links, 404, aliases, Projects, crawler access, visible offer parity and actual share crops. Record unverified cache behavior.

### IMP-13 · P2 · Visual distinction · Phase 03 · 6–10 h for comparable concepts

- **Evidence and impact.** Similar panels and repeated hierarchy give the review catalog more visual weight than the ownership story. Tablet leaves unused space beside the portrait. Memorability is untested.
- **Action and dependencies.** Compare the audit's editorial and interactive concepts using approved Phase 02 facts. Test original typography, responsive composition, portrait, diagram, CTA and static states. Rene selects the direction.
- **Risk and acceptance.** Avoid ornamental complexity. Both work in light and dark, on keyboard and touch, with long German text and reduced motion. Score role clarity, evidence comprehension, contact task and feasibility before visual preference.

### IMP-14 · P2 · Measured delivery · Phase 04 and release · 3–6 h

- **Evidence and impact.** Mobile simulation shows long startup tasks, the largest shift on Services and portrait LCP on Home. Local JS entry sums include repeats. Actual transfer and user latency remain unknown.
- **Action and dependencies.** On an authorized connected build trace startup, prefetch, hydration, layout shifts, image responses and interaction under matched profiles. Compare multiple runs before budgeting.
- **Risk and acceptance.** Avoid optimizing an interception artifact. Record build, device, cache, network, CPU, median and spread. Separate laboratory and field data. Require a trace or controlled comparison for causal claims.

### IMP-15 · P2 · Design system and maintenance · Phases 04–05 · 3–6 h for assessment

- **Evidence and impact.** CSS and theme fallbacks differ. MUI, native elements, Font Awesome and custom SVG coexist. State styles can drift.
- **Action and dependencies.** After IMP-13, inventory selected primitives and define token ownership. Test one difficult control on today's stack. Benchmark a selective replacement only if it fails a requirement.
- **Risk and acceptance.** Verify SSR and hydration, themes, focus, translations, icon semantics and bundle impact. Record migration cost, licensing, rollback and whether retaining the existing implementation meets the requirement.

## Optional work and exclusions

### IMP-16 · P3 · Interactive example · Phase 06 candidate · 5–10 h

- **Evidence and impact.** Simulations communicate the failure visually. They do not prove a real outcome. Deeper interaction may improve comprehension.
- **Action and dependencies.** Extend one controlled example only if IMP-06 and IMP-13 show a remaining need. Include retry, reset and static explanation.
- **Risk and acceptance.** No dependency on live services, animation or precise gestures. Test deliberate repeats and retries separately. Measure cost against IMP-14 and compare understanding with the text version.

### IMP-17 · P3 · Dormant code · Separate maintenance change · 2–5 h for inventory

- **Evidence and impact.** Unmounted background, old pricing helpers and older tests add maintenance surface. Removal savings are unknown.
- **Action and dependencies.** Trace dependents and historical uses after IMP-07. Inventory middleware migration separately before a framework upgrade.
- **Risk and acceptance.** Prevent loss of useful coverage, hidden Projects or redirect behavior. Require explicit removal scope, rollback and equivalent tests. Make delivery claims only from matched builds.

### IMP-18 · Deferred · Unproven specialization and stack rewrite · No implementation budget

- **Evidence and impact.** No evidence of prototype-specific demand or a blocking MUI limitation. A new niche or site-wide replacement would divert effort from verified problems.
- **Action and dependencies.** Keep modernization broad and Projects hidden. Reject a rewrite based solely on aesthetics or installed packages. Revisit separately with demand evidence, publication rights or an approved requirement that fails IMP-15.
- **Risk and acceptance.** A new proposal needs a bounded benefit, alternatives, representative evidence, effort and owner approval. Do not make full-stack, revenue, compliance or client outcome claims without evidence.

## Earliest useful release

Phase 02 recommends an early release on the current layout after owner review. Slice A repaired IMP-02–04 with IMP-07 coverage on the current layout. Slice B still needs approved copy. Triage IMP-01 before publication. Follow with IMP-05–06 and aligned metadata, checking IMP-08–09 and IMP-11 for any affected statements. Keep unrelated commercial, CV, visual and infrastructure decisions separate. Each approved PR targets `development` and waits for Rene's merge and continuation. Deployment requires separate authorization. This register update does not authorize Slice B, Phase 03 or publication.
