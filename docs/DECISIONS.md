# Portfolio decisions

Use [positioning](POSITIONING.md) for professional context and the [agent guide](../AGENTS.md) for operating rules. These entries are dated **2026-12-28**. For later decisions add the date, ID, status, reason, evidence and any superseded ID. Record who approved a change. Proposals and open questions never authorize implementation.

## Approved by Rene

- **D01 · Professional direction.** Retain “Senior Frontend Engineer · Independent Consultant”. Prioritize long-term frontend ownership. The title reflects demonstrated work and leaves room for growth.
- **D02 · Evidence and privacy.** Keep client details private and distinguish simulations, tested behavior and production outcomes. Keep Projects hidden until evidence and publication rights justify reconsideration.
- **D03 · Workflow.** Use the repository for shared context, one editor, independent review and explicit owner approvals. Keep unpublished content local. Preserve credential isolation so verification cannot use live services.
- **D04 · Design before technology.** Explore at least two distinct responsive concepts before choosing architecture. Learning and content opportunities must serve a demonstrable product need. Phase 00 authorizes setup and evaluation only.

## Proposed for investigation

- **D05 · Earlier release.** Improve the ownership statement and connect it to evidence and the existing team inquiry path. A small, reversible copy change could ship independently of the visual redesign after approval.
- **D06 · Engagements.** Test “Working together” at the existing `/services` URL. Keep an ongoing role primary and reviews optional. Compare clarity and search intent against the current label. Private estimates may reduce price anchoring but also remove a useful qualification signal. See D10.
- **D07 · Engineering evidence.** Start with duplicate submissions. Compare an interactive, deterministic simulation with [retry tests](../tests/contact-security/idempotency.test.ts). Explain differences and failure cases. Keep the example isolated from live delivery. Prototype modernization remains a demand hypothesis.
- **D08 · Implementation choices.** Benchmark the existing stack against the selected design. Compare selective component replacement, styling and motion options only where a specific constraint is demonstrated. Estimate accessibility, delivery, bundle, licensing and maintenance costs before recommending migration. Phase 04 recorded that benchmark for Direction A. Continuation into Phase 05 keeps the current stack.

## Awaiting Rene’s approval

- **D09 · Disclosure and release scope.** Which details of the current role may be shared? Approve exact wording, evidence and localized copy before public use. Confirm any early release separately.
- **D10 · Commercial policy.** Decide whether to retain or move published review fees, currency selection and AI-related terms into proposals. Separate display changes from changes to the underlying terms. Check [Services](../src/components/layouts/ServicesPage/ServicesPage.tsx), [Terms](../src/components/layouts/TermsPage/TermsPage.tsx), localized copy, inquiry links, schema, SEO and tests together. Preserve current behavior pending approval.
- **D11 · Future work.** Confirm the next phase and its scope. Final design, technical adoption, installations, version control actions, deployment and publication are separate decisions. Phase 02 documentation does not resolve D11 for implementation.

## Rejected for current positioning

- **D12 · Established full-stack positioning and unverified success claims.** Rene ruled these out. They exceed the evidence. Revisit capabilities only with demonstrated work. No candidate UI technology has been rejected.

## Coordination update · 2026-12-28

- **D13 · Approved by Rene.** Phase 00 accepted. Phase 01 covers the audit, safe local evidence and project records only. No application edits, installations, Git writes, deployment or publication in this phase. This resolves the Phase 01 scope question in D11. D04 stands. Test the case for an early release after content planning before committing to the full redesign effort.
- **D14 · Approved by Rene.** Use [project state](PROJECT_STATE.md) as the current handoff and [the shared guide](../AGENTS.md) for continuation. Codex coordinated and verified Phases 00 and 01. A short confirmation starts the last recommended ordinary step within scope. This extends D03 and replaces repeated prompts for routine work in D11. Keep separate approvals for restricted actions. D16 later moved coordination to Cursor.
- **D15 · Approved by Rene.** The existing base is `development`, confirmed against the local branch and remote-tracking ref. When an approved change reaches its commit and PR step, the coordinator creates a feature branch from that base, stages only in-scope changes, commits, pushes the branch and opens the PR into `development`. Rene reviews and merges, then signals continuation. This is the standing Git authorization within D11. D13 still applies to Phase 01. D16 assigns the coordinator role to Cursor.

## Coordination update · 2026-12-28 · Phase 02

- **D16 · Approved by Rene.** Cursor is the primary coordinator and execution agent. Rene retains final authority over positioning, public claims, commercial strategy, pricing, legal terms, final visual direction, major architecture, dependency installations, infrastructure, deployment, publication and external communications. This supersedes the Codex coordination role in D14. D03, D13 and D15 stand, with Cursor performing the Git steps previously assigned to Codex when an approved change reaches commit and PR.
- **D17 · Phase 02 authorization.** Phase 02 covers narrative, evidence, information architecture, journeys, commercial comparison, candidate copy, localization requirements and an early-release recommendation. No application source, translations, assets, CVs, dependencies or configuration changes. After verification, Rene authorized a feature branch, a documentation commit, a push and a pull request into `development`. Do not merge. Do not treat candidate copy as approved.

## Proposed after Phase 02

These entries record Phase 02 recommendations. They are not approved.

- **D18 · Narrative and proof.** Lead with frontend handover. Use the contact retry decision as the first public example. Keep the Interface Lab labeled as simulation. Requires D09 before publication.
- **D19 · Early release.** Repair the inquiry path, then apply approved copy and text evidence on the current layout, before visual concepts. Requires separate implementation authorization.
- **D06 remains proposed.** Phase 02 recommends testing “Working together” at `/services` while keeping prices and review access until D10.

## Direction and technology · 2026-12-28 · Phase 03 choice and Phase 04

- **D20 · Approved by Rene.** Direction A, the cinematic ownership studio, is the chosen visual direction. Direction B remains unselected. This records the Phase 03 choice. It does not approve production visual work, copy, prices, legal terms or a new public title. The live title remains “Senior Frontend Engineer · Independent Consultant”. The senior-software-engineer request is still unconfirmed. Python, backend and system design remain developing expertise. D01 and D12 stand.
- **D21 · Approved by continuation after Phase 04 merge.** Keep the current Next.js, React, TypeScript, MUI, Emotion and SCSS stack for Direction A. Deliver studio motion with CSS, existing observers and reduced-motion hooks. Do not add Tailwind, shadcn, Framer Motion or Three.js for this direction. Do not install packages. Selective replacement waits for a demonstrated control failure. See [Phase 04](PHASE_04_TECHNOLOGY.md). Phase 04 merged in #183 at `e358b82`. Rene then asked to continue with Phase 05.
- **D22 · Phase 05 authorization.** Phase 05 establishes accessible studio primitives, tokens, motion rules, responsive rules and representative states for Direction A. It does not replace the homepage. Phase 06 remains the implementation phase. After verification, a feature branch, commit, push and pull request into `development` are authorized. Do not merge.

## Portfolio review · 2026-12-29

- **D23 · Website title approved by Rene.** Use “Senior Software Engineer · Independent Consultant” for the portfolio, with local equivalents in Slovenian and German. This supersedes the earlier website title and the title question in D20. Frontend ownership remains the specialty. Preserve historical roles and existing CV files. No expansion of backend claims or client disclosure.
- **D24 · Approved content from Phase 02.** Rene approved “I own the frontend, from architecture to release.” and “I work with product teams to modernize React and Next.js applications while shipping new features.” Use natural Slovenian and German equivalents. Add a short example under the simulated double-click case in all three languages, linking to this site's public retry test without promising delivery. Remaining Phase 02 wording, commercial terms and public release are separate decisions.
- **D25 · Review scope.** Rene requested a whole-site design and plan review and implementation in a feature PR into `development`. #186 already introduced Motion. Keep the existing stack and reuse its motion support alongside CSS perspective and inline SVG. No new dependencies are needed for the portrait or capability artwork. Use Git and the GitHub CLI. Rene reviews and merges. No deployment.

- **D26 · Rene's Phase 07 feedback, 2026-12-29.** Use technical lettering for the surname and a more intricate portrait graphic. Respond to the pointer anywhere in the viewport and to scrolling across interactive artwork. Replace the About tool inventory with higher-level skills. Keep selected stack examples in the introduction for context. Verify the revised artwork and copy in review.

- **D27 · Approved direction, 2026-12-29.** Rene asked to remove the Experience anchor from primary navigation and the fixed-price catalog, costs and delivery estimates from the site. Keep the existing /services address under “Working together”, demonstrate engineering judgment and direct the main inquiry to long-term collaboration. Preserve Experience on Home. This resolves D06 and supersedes the earlier requirement to publish prices in D10.
- **D28 · Approved by Rene, 2026-12-29.** Move fees and scope to written agreements in all three languages, including extra work and AI-related pricing. Preserve VAT, liability, access, tool restrictions and other provisions. This authorizes the site copy change only.
- **D29 · Requested by Rene, 2026-12-29.** Align the three primary titles and extend entrance motion. Use brief, finite illustration movement so the page settles while visitors read or type. Keep static and reduced-motion versions complete.

## Portfolio review · 2026-12-30

- **D30 · Requested by Rene, PR #200.** Extend the existing localization branch to review copy, Senior Software Engineer metadata and interaction feedback. Keep D23, D26 and D28. Improve discovery without changing the employment history, claiming backend expertise or hiding skills behind an autoplay carousel. Preserve native PDF links. Browser-managed downloads do not expose save completion to the page. Use a short arrow animation and reserve the flight animation for a successful contact response. Final copy, visuals and release remain with Rene.

## Positioning and visual review — 2027-01-02

- **D31 — Requested by Rene.** Lead with Senior Software Engineer. Keep independent consulting and frontend expertise in supporting copy across EN, SL and DE. Retain the titles of past jobs and avoid claims of backend experience. Use Rene Krajnc as the sole site name in WebSite and Open Graph metadata. The domain remains the canonical URL. Google chooses the displayed name.

## Proposed sequence

Each step depends on the preceding evidence unless marked optional. The numbers below refer to this redesign only. The sequence is a planning aid, never a current-task pointer.

1. Audit claims, journeys, references, rendered pages and measurement gaps. Agree on proof, audiences and baseline.
2. Approve content and navigation. Optionally release a narrow localization-safe copy improvement with no change to terms. Phase 02 recommends pairing that copy with inquiry-path repairs. See D19.
3. Compare a premium editorial portfolio and an interactive engineering experience on the same content and tasks. Rene selects a direction. Direction A, the cinematic ownership studio, is now chosen. See D20.
4. Test feasibility and approve architecture, budgets, migration boundaries and rollback. Phase 04 recorded the recommendation. See D21.
5. Establish accessible design primitives, responsive rules and representative states. Phase 05 records those foundations. See D22. Homepage composition remains Phase 06.
6. Implement localized journeys and one evidence-backed demonstration in small, independently reviewed changes.
7. Verify accessibility, performance, behavior, SEO, CVs and brand consistency. Resolve release blockers.
8. Prepare release, rollback and owner checks. Deploy only with separate authorization. Evaluate results before further changes.
