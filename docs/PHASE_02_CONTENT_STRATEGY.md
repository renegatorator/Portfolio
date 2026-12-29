# Phase 02 · Professional content strategy

**29 December 2026 update.** D27–28 supersede the earlier recommendation to keep prices and fixed reviews visible. The current [implementation plan](REMAINING_IMPLEMENTATION_PLAN.md) keeps the existing URL under “Working together”. Experience remains a homepage section. Keep fees, scope and delivery estimates in individual discussions and written agreements. The comparisons below describe the earlier strategy.

**28 December 2026 · Documentation only · Candidate copy awaits owner review.** Start with [project state](PROJECT_STATE.md). Use [positioning](POSITIONING.md) for confirmed facts, [decisions](DECISIONS.md) for approvals, the [Phase 01 audit](PHASE_01_AUDIT.md) as the historical baseline and the [improvement register](IMPROVEMENT_REGISTER.md) for identifiers. This document does not approve publication, prices, legal terms, design or implementation.

Application revision inspected: `6bf055c` on `development` at `4350680`. Phase 01 documents are present. Live pages, field performance and visitor research were not re-measured in this phase.

## Assessment

The site already names a senior frontend consultant and offers ongoing work. A founder or CTO still has to assemble the proof. The introduction repeats ownership and stack. Shared decisions sit in experience. The most concrete example on Home is a labeled simulation whose identity model does not match the contact implementation. Fixed-price reviews have more depth than the long-term path.

**Recommendation.** Keep the title. Lead with what a team can hand over. Put one bounded engineering decision, with its limit, next to that claim. Keep one site and the existing URLs. Repair the inquiry path before treating a copy change as a public release. Do not start a visual redesign until Rene approves the narrative and the early-release scope.

Visitor behavior below is a hypothesis from page structure and source review. No participants were recruited.

## Professional narrative

### What Rene does

Rene Krajnc is a Senior Frontend Engineer and Independent Consultant. He takes responsibility for the frontend of product applications: how the interface is structured, how it talks to APIs, how shared UI stays consistent, and how a change is reviewed before release. He works with product and engineering teammates. He does not present himself as a people manager, an established backend engineer or a full-stack specialist.

Confirmed background, from [positioning](POSITIONING.md): more than seven years in frontend engineering; independent consulting for a US technology company; architecture and feature delivery; shared UI and design-system ownership; modernization; interactive visualization; API collaboration; automated testing; conventions and technical decisions. Earlier work covers online ticketing, ticket vending machines and parcel locker management. Working languages are Slovenian, English and German.

### What he takes responsibility for

A team can hand over frontend architecture, incremental modernization, feature delivery in an existing React and Next.js product, interface quality, and the conventions that keep those changes reviewable. Backend, Python, PostgreSQL, database design, infrastructure and system design remain developing expertise. API collaboration is demonstrated work. It is not a claim of backend ownership.

### What distinguishes him

The useful distinction is judgment under product constraints: ship a feature, improve the shared system in the same change, and say where the evidence ends. Previous industry work on passenger purchases, station machines and parcel operations is relevant because those interfaces had to stay usable for operators and the public. Military service is brief context for clear communication under pressure. It is not a leadership credential.

### Why a founder or CTO would trust him with an existing product

Trust should come from a bounded example, not from a stack list. The public example recommended below is the contact form’s duplicate-submission and retry behavior on this site. It shows a failure, a rejected shortcut, a chosen identity model, synthetic tests and an honest limit. It does not prove a client outcome.

### How he decides, modernizes and delivers

The working pattern, confirmed as current responsibility rather than a measured result: break a larger change into smaller releases; keep the product shipping; agree API states that the interface must handle; review and test the change; leave conventions the team can reuse. Incremental modernization is a method. No migration impact or performance delta is verified for publication.

### Working with product and engineering teams

Copy should describe collaboration, review and handover. It should not imply that Rene manages engineers. Equaleyes mentoring was one intern on a required placement. Do not describe it as mentoring several junior developers.

### Using AI responsibly

AI tools, including Cursor and ChatGPT, are part of the current workflow. The public claim is human review, tests and the client’s rules. The existing 15% review supplement when work is done without AI tools is a commercial term. Phase 02 does not change it. Prominence of that term is a separate owner decision under D10.

### Transfer of previous industry experience

Bring one user task forward: an interface had to reflect an API state, an operator constraint or a failed request. Keep operator names already public in experience copy unless Rene asks to condense them. Do not add audience-size claims. The Equaleyes line about applications used by a large number of people remains unsourced.

### Message hierarchy

| Layer          | Keep in the first screen or first scroll | Deeper, after the claim                          | Remove or condense                                                             |
| -------------- | ---------------------------------------- | ------------------------------------------------ | ------------------------------------------------------------------------------ |
| Identity       | Name, portrait, exact title              | Languages, location, CV                          | Repeated stack line if the title already carries React, Next.js and TypeScript |
| Responsibility | What a team can hand over                | Collaboration, testing, incremental delivery     | “Several applications” until D09 clears a count or a neutral substitute        |
| Proof          | One decision with a limit                | Experience, simulation labeled as simulation, CV | Simulation as if it were the implementation                                    |
| Action         | Team inquiry                             | Focused review as a first step                   | Review catalog competing with the primary action                               |
| Background     | Dated tenure                             | Ticketing, lockers, brief military context       | Unsourced scale, lead wording that implies reports                             |

Preserve the professional title in every language. English role wording may stay consistent, with a natural local explanation.

## Claim-to-evidence mapping

Evidence classes used below: **owner-confirmed** experience; **public implementation** that a reader can inspect in this repository; **controlled test** results from synthetic credentials; **illustrative simulation**; **hypothesis**; **unsupported**; **developing expertise**.

Repetition across the site, CV and translations is not independent verification.

| Claim                                                      | Evidence                                                                    | Source                                                                                                 | Strength                                         | Audience                            | Website location             | Confidentiality                           | Approval                                        | Missing evidence                                         | Recommended wording                                                                                                  |
| ---------------------------------------------------------- | --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ | ------------------------------------------------ | ----------------------------------- | ---------------------------- | ----------------------------------------- | ----------------------------------------------- | -------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Senior Frontend Engineer · Independent Consultant          | Dated history from September 2019; current consulting from July 2026        | Positioning; experience dates in `src/constants/rene.ts`; public CVs                                   | Owner-confirmed                                  | All                                 | Hero, title, metadata        | Low                                       | D01 already retains the title                   | CV title and email still need IMP-09 reconciliation      | Keep the exact dual title                                                                                            |
| More than seven years in frontend engineering              | Start date September 2019; computed years on Home                           | `getCompletedExperienceYears`; positioning                                                             | Owner-confirmed                                  | Recruiter, founder                  | Hero proof                   | Low                                       | Confirm before changing the start date          | None for the year count itself                           | Keep the dated tenure                                                                                                |
| Owns frontend architecture for a US technology company     | Current consulting responsibility                                           | Positioning; Home and experience copy                                                                  | Owner-confirmed, client anonymous                | Founder, CTO                        | Hero, experience             | High if identifying details appear        | D09 for any extra detail                        | Application count, product names, screens                | “I take responsibility for frontend architecture on a current US product engagement.” Avoid “several” unless cleared |
| Ships features while modernizing React and Next.js code    | Current responsibility list                                                 | Positioning; experience bullets                                                                        | Owner-confirmed                                  | Founder, established team           | Hero, capabilities, services | Medium                                    | D09 for examples                                | A publishable before/after from client work              | Describe the method. Claim no measured business result                                                               |
| Shared UI and design-system ownership                      | Current responsibility                                                      | Positioning                                                                                            | Owner-confirmed                                  | CTO, EM                             | Capabilities, experience     | Medium                                    | D09 for any system detail                       | Public component inventory                               | “I keep shared interface pieces consistent so features can reuse them.”                                              |
| Interactive visualization and API collaboration            | Current experience bullets                                                  | `workExperience.experiences.consulting`                                                                | Owner-confirmed                                  | CTO, EM                             | Experience; later homepage   | Medium                                    | D09                                             | A synthetic chart example if client charts cannot appear | Name the user task. Do not show client data                                                                          |
| Automated testing and conventions                          | Current experience; this repository’s contact tests                         | Positioning; `tests/contact-security`                                                                  | Owner-confirmed plus public implementation       | CTO, EM                             | Decision section; GitHub     | Low for this site’s tests                 | D09 if client tests are mentioned               | Client test practice                                     | Point to this site’s synthetic tests as the inspectable example                                                      |
| Duplicate-submission and retry handling                    | Content-hash identity, claim hold, Resend idempotency keys, synthetic tests | `src/server/contact/contactIdentity.ts`; `tests/contact-security/idempotency.test.ts`; delivery helper | Public implementation plus controlled tests      | CTO, EM, founder with a prototype   | Recommended decision section | Low if secrets and live delivery stay out | D09 for publication of the write-up             | Production delivery logs                                 | See the demonstration section. Do not claim production outcomes                                                      |
| Homepage failure stories                                   | Interface Lab scenarios                                                     | `InterfaceLab`; `interfaceLab` copy                                                                    | Illustrative simulation                          | All                                 | Home                         | Low                                       | Keep the simulated label                        | Alignment with the real identity model                   | “Simulated examples.” Do not present them as the contact implementation                                              |
| Accessibility and performance skill                        | Review offers; this site’s known gaps                                       | Services copy; Phase 01 audit                                                                          | Mixed: offered service, incomplete public proof  | Founder, established team           | Services; later capabilities | Low                                       | D10 for offer wording                           | A public before/after on a permitted page                | Offer the review. Do not claim this site is a finished accessibility case study                                      |
| Previous ticketing and locker work                         | Experience entries                                                          | Experience copy; positioning                                                                           | Owner-confirmed                                  | Recruiter, established team         | Experience, about            | Low for already public operator names     | IMP-09 if CV wording differs                    | None required for the industry list                      | Keep the industries. Condense overlapping ticket bullets                                                             |
| Mentored an intern                                         | One placement                                                               | Experience copy; owner preference recorded in Phase 00                                                 | Owner-confirmed                                  | EM                                  | Experience                   | Low                                       | Keep the current scoped wording                 | None                                                     | Keep “an intern,” not a team of juniors                                                                              |
| Large audience at a former employer                        | Experience bullet                                                           | `workExperience.experiences.equaleyes`                                                                 | Unsupported                                      | Recruiter                           | Experience                   | Low                                       | Remove or source                                | Any audience figure                                      | Replace with a responsibility, not a scale claim                                                                     |
| Teams in Europe and the US                                 | About and hero proof                                                        | Positioning; about copy                                                                                | Owner-confirmed at a general level               | Founder, recruiter                  | Hero, about                  | Low                                       | Confirm if a location list is added             | Named clients                                            | Keep the general line                                                                                                |
| Works in Slovenian, English and German                     | About, contact, localized site                                              | Positioning; locales                                                                                   | Owner-confirmed                                  | Recruiter, DACH or Slovenian reader | About, contact               | Low                                       | None                                            | None                                                     | Keep                                                                                                                 |
| Uses AI with human review                                  | About methodology; services FAQ                                             | About and services copy                                                                                | Owner-confirmed process                          | Founder, CTO                        | About; services FAQ          | Low                                       | D10 if the fee term moves                       | Client AI policy text                                    | Keep review and client rules. Do not lead with tools                                                                 |
| Backend, Python, PostgreSQL, infrastructure, system design | Skills grid lists SQL and Node.js with little context                       | Positioning; `src/constants/rene.ts`                                                                   | Developing expertise                             | CTO, recruiter                      | Skills, later about          | Low                                       | D12                                             | Demonstrated backend ownership                           | Label as working knowledge or ongoing learning. Keep the frontend title                                              |
| Prototype rescue as a specialty                            | Services modernization path; no demand study                                | Positioning                                                                                            | Hypothesis                                       | Founder with a prototype            | Optional later section       | Low                                       | Validate demand and a publishable example first | Any client prototype case                                | Offer modernization. Do not claim a rescue specialty                                                                 |
| Reply within two business days                             | Contact, services, monthly support                                          | Contact and services copy                                                                              | Public commitment, not re-verified operationally | All                                 | Contact, services            | Low                                       | IMP-08                                          | Actual workflow confirmation                             | Keep until Rene confirms or revises. Do not add a new SLA                                                            |
| Fixed review prices and AI supplement                      | Public price lists and services copy                                        | `src/constants/publicPrices.ts`; services copy                                                         | Public commercial terms                          | Founder seeking a review            | Services                     | Low                                       | D10                                             | Conversion effect                                        | Do not change amounts or terms in this phase                                                                         |
| Open to new collaborations                                 | Availability line                                                           | Locale `availability`                                                                                  | Public statement                                 | Recruiter, founder                  | Header or hero               | Low                                       | Confirm current capacity                        | Calendar availability                                    | Keep only if still true                                                                                              |
| Hidden Projects demonstration                              | Flag and middleware                                                         | `src/constants/publicSite.ts`; `src/middleware.ts`                                                     | Public implementation                            | Recruiter who finds an old URL      | Not in nav                   | Medium if assets leak                     | D02                                             | IMP-01 asset review                                      | Keep hidden. Do not use it as frontend-ownership proof                                                               |

### Recommended public demonstration

**Selected decision:** duplicate-submission and retry behavior on this site’s contact path.

This is the strongest inspectable example. The failure is familiar, the implementation is in the public repository, and synthetic tests already exist. It does not require client material.

**Failure.** A visitor can send the same inquiry twice: a double click, a retry after a lost response, or a second tab. Two deliveries would create two owner emails and two confirmation emails. A lost response can also hide whether the first attempt already succeeded.

**Constraints.** The form must stay usable. The browser cannot be trusted as the only lock. Delivery uses an email provider with its own idempotency keys. Abuse controls already reserve quota. Tests must stay on synthetic credentials. The public write-up must not expose hash secrets, provider keys or live mailbox behavior.

**Alternatives considered independently.**

| Approach                                                     | What it does                                                                         | Why it is insufficient alone                                                                                                                              |
| ------------------------------------------------------------ | ------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Disable the button after the first click                     | Stops many double clicks                                                             | A retry, a second tab or a replayed request still reaches the server                                                                                      |
| Debounce or ignore clicks for a short time                   | Reduces accidental repeats                                                           | Timing is not identity. A later legitimate retry can be dropped or a slow double submit can pass                                                          |
| Client-generated operation ID, as in the homepage simulation | Gives each attempt a stable ID if the client stores it                               | The current contact request does not send such an ID. A client can omit or change it. The simulation’s “stable operation ID” is not the implemented model |
| Server identity from normalized content                      | Same name, email, message and optional topic or website produce the same inquiry key | A deliberate edit is a new submission. Two different people do not share a key. This is what `createContactFingerprints` implements                       |
| Provider idempotency keys only                               | Helps the email API avoid a second send for the same key                             | The application still needs a stable key, a claim, and a rule for confirmation versus inquiry                                                             |

**Decision in the current code.** Identity is a keyed hash of environment, name, normalized email, message, and optional topic and website. Inquiry and confirmation keys are distinct. A fresh duplicate inside the claim hold is busy. A later retry of the same content reuses the inquiry key. Confirmation is not sent first when the inquiry result is uncertain. Delivery uses separate Resend idempotency keys. The homepage simulation instead describes a button lock plus a stable operation ID.

**Verification.** `tests/contact-security/idempotency.test.ts` checks identical versus changed content, busy duplicates, key reuse on retry, deadline handling, stale claims, and an uncertain inquiry that retries with the same key. These are controlled tests with synthetic fixtures and an in-memory store. They are not a live send and not a production outcome.

**Limitations.** Content identity treats an edited message as a new inquiry. It does not prove mailbox receipt. It does not measure how often visitors double-click. The Interface Lab remains an illustration of the failure, not a recording of this implementation. Phase 02 recommends explaining that difference in text beside the simulation. An interactive rebuild is IMP-16 and is not required for the first proof.

**Other candidates considered.** Lost-draft handling and stale search responses are also simulated on Home. They are useful illustrations. They have less public test evidence on this site than the contact retry path. A client modernization story would be stronger commercially and is blocked by confidentiality until D09.

## Information architecture

Keep four public destinations in the header: Home, the engagement page at `/services`, Contact, and in-page Experience on Home. Keep legal notice, privacy and terms in the footer. Keep Projects hidden. Do not add About, Capabilities or Demonstrations as separate routes. Preserve `/`, `/services`, `/contact`, `/privacy`, `/terms`, `/legal-notice` and German `/impressum`.

English remains the unprefixed default. Slovenian and German keep their prefixes.

### Homepage

**Recommended section order**

1. Introduction: name, title, responsibility, primary team action, secondary review action
2. Ownership decision: the retry example, with simulation versus implementation labeled
3. Capabilities: architecture, incremental modernization, interface quality
4. Experience and CV
5. About: languages, working method, AI review, brief earlier-industry and military context
6. Contact invitation

**Why this order.** A founder can see the handover and the next step immediately. A CTO can inspect one decision before the skills grid. Experience remains available for recruiters without forcing every visitor through a catalog. The current order is Introduction, Capabilities, Interface Lab, Experience, About, Contact. Moving the decision above capabilities puts proof next to the claim. Capabilities then explain the kinds of work the decision illustrates.

| Section            | Purpose                        | Audience                  | Main message                                      | Evidence                                     | Primary action                         | Secondary action              | Preserve                         | Remove                                                | Rewrite                                  | Add                                      |
| ------------------ | ------------------------------ | ------------------------- | ------------------------------------------------- | -------------------------------------------- | -------------------------------------- | ----------------------------- | -------------------------------- | ----------------------------------------------------- | ---------------------------------------- | ---------------------------------------- |
| Introduction       | Identify Rene and the handover | All                       | Senior frontend ownership for an existing product | Title, tenure, portrait                      | Discuss working together, topic `team` | Focused review at `/services` | Portrait, title, languages later | Repeated stack if redundant; “several” until cleared  | Headline and support                     | One limit sentence if space allows       |
| Ownership decision | Show judgment                  | CTO, EM, founder          | A retry must not create a second inquiry          | Tests and implementation; labeled simulation | Read the decision                      | Open Contact                  | Simulated label                  | Treating the lab as production proof                  | Lab intro so it points to the real model | Short text explanation and test pointer  |
| Capabilities       | Name the work types            | Founder, established team | Architecture, modernization, quality              | Owner-confirmed responsibilities             | Team inquiry                           | Services                      | Three headings                   | Unsourced quality outcomes                            | Descriptions toward handover             | None required                            |
| Experience         | Dated record                   | Recruiter, EM             | Where the work happened                           | Owner-confirmed roles                        | Download CV                            | About                         | Company marks; current anonymity | Unsupported audience line; overlapping ticket bullets | Current-role bullets toward decisions    | None                                     |
| About              | Human working context          | Founder, recruiter        | How collaboration works                           | Languages, method, AI review                 | Contact                                | CV                            | Military brevity; language list  | Tool-first AI framing                                 | Methodology toward review                | Developing-expertise note if skills stay |
| Contact band       | Close the visit                | All                       | Describe the team need                            | Existing reply window, pending IMP-08        | Contact                                | Email                         | Email fallback                   | Review-first invitation if it hides the team path     | Invitation toward ongoing work           | Topic `team` on the primary link         |

### Engagement page at `/services`

**Purpose.** Explain how to work with Rene. Ongoing ownership stays first. Reviews remain available.

**Audience.** Founder, established team, founder with a prototype.

**Main message.** Bring Rene into the team, or start with a bounded review.

**Evidence.** Current role, previous industries, existing process and terms.

**Hierarchy.** Team path, monthly support, then reviews, then implementation, process and FAQ.

**Primary action.** Discuss working together.

**Secondary action.** Ask about a review.

**Relationship.** Home secondary action and Contact topic links land here or on Contact with a topic.

**Preserve.** URL, currency behavior, review findability, inquiry topic mapping, current prices and AI terms until D10.

**Remove.** Nothing commercial in this phase.

**Rewrite.** Page title and lead so the team path is unmistakable. Consider the visible name “Working together” only after D06.

**Add.** A short “what I need from you” line for ongoing work. Keep review depth, but do not let it precede the team offer.

German length at narrow widths is a known reading cost from Phase 01. Shorten repeated explanations when copy is approved. Do not add a second engagement URL.

### Contact

**Purpose.** Start the right inquiry without losing intent.

**Audience.** All.

**Main message.** Describe the product, the handover or the review.

**Evidence.** Email, languages, location, CV, profiles, reply window.

**Primary action.** Send, after the inquiry-path repairs in IMP-03 and IMP-04.

**Secondary action.** Email or CV.

**Preserve.** Email fallback, topic list, optional website field, confirmation that does not echo the message.

**Remove.** A return link that emphasizes prices over the team path, if it still does.

**Rewrite.** Invitation so ongoing work is the default reading, with reviews still named.

**Add.** Nothing until IMP-03 keeps an explicit topic when a draft exists.

### Experience, about and capabilities

These stay homepage sections. Experience is the recruiter record and CV location. About holds languages and working method. Capabilities stay three scannable responsibilities. Do not create `/about` or `/experience` routes.

### Engineering demonstrations

Keep one demonstration on Home. Label simulation, implementation and tests separately. Do not revive Projects as the proof. A later interactive version is optional.

### Navigation and footer

Header: Home, Services or Working together, Contact. Language, theme and skip link stay. In-page Experience and About links can remain on Home. Footer: legal notice, privacy, terms, cookie preferences. Do not duplicate the full header in the footer. Do not add Projects while it is hidden.

### CV access

Keep localized PDF downloads on Experience and Contact. Recruiters should not have to hunt. HTML experience must remain sufficient if a PDF is not opened. IMP-09 still requires Rene to reconcile titles, dates and the public email.

### Legal and privacy

Keep current URLs and operator identity. Do not edit terms, privacy or legal copy in Phase 02. IMP-08 remains an owner review before any related release.

### Hidden Projects route

Keep `publicProjectsVisible` false. Middleware continues to send `/projects` to Home experience. The demonstration’s full-stack and database language must not become the public positioning. IMP-01 remains a private confidentiality review.

### SEO and social metadata

Keep canonical paths, locale alternates and the hidden Projects decision. Align Home and Services titles and descriptions with the ownership narrative after copy approval. Keep the name and role. Do not promise ranking changes. Social card updates wait for approved copy and a permitted preview. Person and offer schema must stay consistent with visible terms.

## Six visitor journeys

One structure serves all six. The journeys below are reading hypotheses, not measured behavior.

### 1. US startup founder seeking frontend ownership

- **Entry.** Home, often from a profile or referral.
- **Question.** What can I hand over and still keep shipping?
- **Promise.** Senior frontend responsibility on an existing product, with a direct team conversation.
- **Evidence.** Title, current consulting, one retry decision, previous product interfaces.
- **Sequence.** Introduction, decision, capabilities, contact.
- **Objection.** Unclear first weeks, or a site that looks like a review shop.
- **Desired action.** Team inquiry.
- **Contact route.** `/contact?service=team`.
- **Friction.** Notice covering the first action; review catalog; anonymous proof that is too vague.
- **How the structure addresses it.** Team action first; decision before catalog; Services keeps ongoing work above reviews.

### 2. CTO evaluating a senior engineer

- **Entry.** Home or GitHub.
- **Question.** How does Rene decide what to change, and how is it verified?
- **Promise.** Constraints, a rejected shortcut, a test and a limit.
- **Evidence.** Contact identity code and synthetic retry tests; labeled simulation.
- **Sequence.** Introduction, decision, experience, GitHub if they want the code.
- **Objection.** Framework claims without trade-offs; simulation presented as proof.
- **Desired action.** Technical conversation.
- **Contact route.** Team topic, with room to describe the system.
- **Friction.** No bridge from the lab to the test; skills grid implying backend depth.
- **How the structure addresses it.** Decision section names the real model and the test boundary.

### 3. Engineering manager evaluating technical maturity

- **Entry.** Home, then experience.
- **Question.** Can this person ship with the team, review work and leave the codebase clearer?
- **Promise.** Incremental delivery, conventions, testing and scoped collaboration.
- **Evidence.** Current bullets, intern mentoring, retry example, CV.
- **Sequence.** Introduction, decision, experience, about.
- **Objection.** “Lead” language, unclear review habits, title differences versus the CV.
- **Desired action.** Read the CV or start a team conversation.
- **Contact route.** Team or general topic.
- **Friction.** Experience below a long simulation; CV and site mismatch.
- **How the structure addresses it.** Experience stays on Home with the CV; IMP-09 remains a pre-release check.

### 4. Recruiter screening candidates

- **Entry.** Home, Contact or a CV link.
- **Question.** What role, seniority and working context fit?
- **Promise.** Clear title, dated history, languages, remote work, CV.
- **Evidence.** Experience dates, localized CVs, contact facts.
- **Sequence.** Introduction, experience, CV, contact.
- **Objection.** Contract versus employment, availability, leadership scope.
- **Desired action.** Download the CV or write.
- **Contact route.** General or team topic; email fallback.
- **Friction.** CV below the fold; email or title mismatch with the PDF.
- **How the structure addresses it.** Keep CV on Experience and Contact; do not hide the work record.

### 5. Founder with an AI-generated prototype needing professional engineering

- **Entry.** Home simulation or Services.
- **Question.** Can someone keep what works and repair the risky flows?
- **Promise.** Review one workflow, keep working parts, and prioritize repairs. Modernization is the offer. Prototype rescue is not claimed as a specialty.
- **Evidence.** Failure illustrations; health check as a first step; current modernization responsibility.
- **Sequence.** Introduction, labeled simulation, Services review path, contact.
- **Objection.** AI fee language before product risk; lost Health Check topic after a previous Contact visit.
- **Desired action.** Health check or team inquiry.
- **Contact route.** `health-check` or `team`.
- **Friction.** IMP-03 topic loss; dismissive language about generated code.
- **How the structure addresses it.** Keep a review path; repair topic handling; describe the product problem first.

### 6. Established company seeking application modernization

- **Entry.** Home or Services.
- **Question.** Can the product keep shipping while the frontend is upgraded?
- **Promise.** Small releases, compatibility care, tests and a team that still deploys.
- **Evidence.** Modernization responsibility; Next.js assessment as an optional review; previous operational interfaces.
- **Sequence.** Introduction, capabilities, experience, Services.
- **Objection.** Integration risk, ownership after a review, deployment responsibility.
- **Desired action.** Team conversation or upgrade assessment.
- **Contact route.** `team` or `nextjs`.
- **Friction.** Long review catalog; no concrete rollback example from client work.
- **How the structure addresses it.** Team path first; assessment remains available; the retry example shows a release-minded check without inventing a client migration.

## Services and commercial positioning

The primary objective is premium, long-term international engineering work, especially with US technology companies and startups. The site must still leave a clear door for monthly support, modernization, technical reviews, prototype stabilization, accessibility, performance and project work.

Current public facts, unchanged by this phase: long-term collaboration is proposed in writing; monthly support exists at 12 or 24 hours; three specialist reviews have public EUR and USD lists; a health check is described on the page; reviews cost 15% more and take longer without AI tools; the visitor’s team deploys.

### Options compared

| Approach                                             | Seniority                                  | Qualification                                           | Clarity                                            | Search                                              | Friction                                        | Fit to the objective                                        |
| ---------------------------------------------------- | ------------------------------------------ | ------------------------------------------------------- | -------------------------------------------------- | --------------------------------------------------- | ----------------------------------------------- | ----------------------------------------------------------- |
| Retain current Services positioning                  | Mixed. Reviews look like the product       | Public fees can filter small review buyers              | Team path exists, then a long catalog              | “Audits” and “fixed-price” match some queries       | High reading cost, especially in German         | Weak if the visitor wanted ownership                        |
| Rename or reframe as Working together at `/services` | Stronger ongoing signal                    | Reviews remain findable                                 | Matches the primary CTA “Discuss working together” | Loses some “services/audits” query match; URL stays | Low if the URL is unchanged                     | Stronger for founders and CTOs                              |
| Reduce prominence of fixed-price reviews             | Helps seniority                            | Fewer price anchors                                     | Clearer primary offer                              | Review queries may land less precisely              | Lower for team buyers; higher for review buyers | Useful if reviews stay one scroll away                      |
| Move selected pricing into private proposals         | Can look more senior                       | Less self-serve qualification; more inquiries to filter | Fees become a conversation                         | Offer schema and FAQ must stay honest               | Higher for buyers who wanted a number           | Possible later under D10. Not recommended as the first move |
| Keep prices, change only hierarchy and labels        | Seniority from story, not from hiding fees | Fees still qualify review leads                         | Honest                                             | URL and priced offers stay                          | Medium                                          | Best balance until conversion evidence exists               |

Public pricing helps a review buyer decide. It can also anchor a senior engagement to a €690–€1,490 review. No conversion data is available. Search currently has a dedicated Services title. Changing the visible name without changing the URL is reversible.

AI-assisted engineering should stay subordinate to review and client rules. The 15% supplement is already prominent in review copy and the FAQ. Leading with that policy answers a tooling question before the product problem. Keep the term. Do not make it the first commercial sentence.

### Recommendation

Keep `/services`. Keep current prices, currency selection and AI-related terms. Make ongoing work the first commercial story. Keep reviews on the same page, below that story. Treat “Working together” as the preferred visible name for navigation and the page eyebrow, pending D06. Do not move fees into private proposals until Rene decides D10 with the linked surfaces in view: Services, Terms, locales, inquiry topics, schema, SEO and tests.

**Alternatives.** Keep the label Services if Rene prefers search familiarity. Or keep Services in the title and use Working together only as the H1. Moving prices off the page remains available after D10.

**Trade-offs.** Working together is clearer for the primary buyer and weaker for someone searching “accessibility audit.” Keeping prices preserves qualification and the current legal display. Hiding prices may reduce low-fit review leads and increase unqualified team inquiries.

**Decisions for Rene.** D06 label; D10 prices and AI-term prominence; whether the health check stays publicly described; whether monthly-support amounts stay off the page as they are now.

## Candidate copy

Owner review only. Not approved for publication. First person. No new metrics, clients or outcomes.

### Hero

**Recommended headline.** I take responsibility for the frontend of an existing product, and I keep features moving while the system improves.

**Alternatives.**

1. I own frontend architecture for product teams and help them ship without stopping to rewrite everything.
2. I help product teams modernize React and Next.js applications while they continue to deliver features.

Recommend the first headline. It names responsibility and the shipping constraint. The second is closer to current copy and still usable.

**Recommended support.** I work as a senior frontend engineer and independent consultant. On a current engagement I take responsibility for frontend architecture, shared interface work and feature delivery. I agree API behavior with backend engineers, review each change, and keep the work moving in small releases.

**Alternatives.** A shorter support line that omits the current engagement until D09; or a line that keeps “US technology company” if Rene wants that signal without a client name.

**Primary CTA.** Discuss working together.

**Secondary CTA.** See ways to start. Alternative: Request a focused review.

### Professional introduction

I have worked in frontend engineering for more than seven years. I take responsibility for how a product interface is structured, how it handles API states, and how a change is checked before release. I work with product and engineering teammates. I do not need a rewrite in order to be useful.

### Credibility statements

- More than seven years in frontend engineering.
- Current work: frontend architecture, feature delivery and modernization on a US product engagement. Client name withheld.
- Earlier work: passenger ticketing, station machines and parcel locker operations.
- Languages: Slovenian, English and German.

Do not add client counts, user counts or performance percentages.

### Capabilities

- **Frontend architecture.** I decide how the interface is structured, how it talks to the backend, and which pieces the team can reuse.
- **Incremental modernization.** I replace older React and Next.js code in small releases while the product keeps shipping.
- **Interface quality.** I look for why a flow is hard to use or slow to respond, then leave a fix the team can review.

### Engineering ownership example

A visitor can press Send twice, or retry after a lost response. Disabling the button helps, and it is not enough. On this site the server treats the same normalized inquiry as one submission, reuses the delivery key on retry, and keeps a second confirmation from going out first when the first result is uncertain. The homepage scenarios are simulations. The tests use synthetic data. They show the intended handling. They are not a production delivery report.

### Current consulting experience

Independent consulting, Senior Frontend Engineer, from July 2026. I take responsibility for frontend architecture and feature delivery, build interactive charts for comparing data, agree API contracts with backend engineers, modernize existing code in small steps, and set shared conventions for components, types and tests. Client identity stays private.

### Previous experience

Keep the current employers, dates and industries. Condense the two overlapping Margento ticket bullets into one passenger-and-station line if Rene agrees. Replace the unsourced Equaleyes audience line with the React, Next.js and TypeScript delivery work already stated. Keep the intern sentence.

### About

I work with teams in Europe and the US, in Slovenian, English and German. I break a larger change into smaller steps so the team can check the result as we go. I use AI tools in the work, including Cursor and ChatGPT. I follow the client’s rules, and I review and check every change myself. Before professional software work I served in the army, where I learned to communicate clearly and act calmly under pressure.

### Engagement introduction

**Recommended.** Work with me on an ongoing basis when you need someone to take responsibility for the frontend. If you first want a bounded look at accessibility, performance or a Next.js upgrade, those reviews stay available on this page.

**Alternative.** Keep the current Services lead, which already offers ongoing work or a focused review, and change only the section order.

### Contact introduction

Tell me what you need a senior frontend engineer to own, or where a current flow is failing. I’ll reply within two business days.

Keep the reply window only if IMP-08 confirms it.

### Homepage SEO

**Recommended title.** Rene Krajnc | Senior Frontend Engineer

**Recommended description.** Senior frontend engineer and independent consultant. I take responsibility for React and Next.js product interfaces, ship features while improving the system, and work with teams in English, Slovenian and German.

Keep the current title if Rene prefers the existing search snippet. The description should add responsibility, not a review catalog.

### Services SEO

**Recommended title.** Working together | Rene Krajnc

**Recommended description.** Ongoing frontend ownership for product teams, with optional accessibility, performance and Next.js reviews. Scope and fees for ongoing work are agreed in writing.

If D06 keeps Services, use: Senior frontend collaboration and technical reviews | Rene Krajnc.

## Localization

English is primary for international acquisition. EN, SL and DE remain required. Do not modify production translation files in this phase.

### Terminology conventions

| Concept          | EN                                                | SL                                                  | DE                                                  | Notes                                                                 |
| ---------------- | ------------------------------------------------- | --------------------------------------------------- | --------------------------------------------------- | --------------------------------------------------------------------- |
| Title            | Senior Frontend Engineer · Independent Consultant | Keep Senior Frontend Engineer; neodvisni svetovalec | Keep Senior Frontend Engineer; unabhängiger Berater | Do not translate the English seniority title into a weaker local role |
| Primary action   | Discuss working together                          | Pogovorimo se o sodelovanju                         | Zusammenarbeit besprechen                           | Already close; keep                                                   |
| Engagement page  | Working together, pending D06                     | Sodelovanje                                         | Zusammenarbeit                                      | Avoid a literal “Storitve/Leistungen” if D06 passes                   |
| Team topic       | Long-term collaboration                           | Daljše sodelovanje                                  | Längerfristige Zusammenarbeit                       | Match the form topic                                                  |
| Review           | Focused review                                    | Osredotočen pregled                                 | Gezielte Prüfung                                    | Do not lead with Festpreis                                            |
| Contact          | Contact                                           | Kontakt                                             | Kontakt                                             | Keep                                                                  |
| Simulation label | Simulated examples                                | Simulirani primeri                                  | Simulierte Beispiele                                | Required beside the lab                                               |

Avoid literal translation of “I lead frontend development.” Slovenian and German should state responsibility for architecture or delivery without implying people management. German lines need extra length budget at 320 px. Prefer shorter sentences over stacked compounds.

### Proposed hero and actions

**SL headline.** Prevzemam odgovornost za uporabniški vmesnik obstoječega produkta in skrbim, da razvoj funkcij teče, medtem ko se sistem izboljšuje.

**SL support.** Delam kot Senior Frontend Engineer in neodvisni svetovalec. Pri trenutnem sodelovanju skrbim za arhitekturo vmesnika, skupne gradnike in razvoj funkcij. Zaledne inženirje usklajujem glede vedenja API-ja, vsako spremembo pregledam in delo peljem v manjših izdajah.

**DE headline.** Ich übernehme die Verantwortung für das Frontend eines bestehenden Produkts und halte die Auslieferung neuer Funktionen in Gang, während das System verbessert wird.

**DE support.** Ich arbeite als Senior Frontend Engineer und unabhängiger Berater. In der aktuellen Zusammenarbeit verantworte ich Frontend-Architektur, gemeinsame Oberflächenteile und die Umsetzung von Funktionen. Mit Backend-Engineers stimme ich das API-Verhalten ab, prüfe jede Änderung und liefere in kleinen Schritten.

**SL primary / secondary.** Pogovorimo se o sodelovanju / Načini za začetek

**DE primary / secondary.** Zusammenarbeit besprechen / Einstieg ansehen

**SL contact.** Povejte, kaj naj Senior Frontend Engineer prevzame, ali kje se trenutni tok zatika.

**DE contact.** Beschreiben Sie, wofür Sie einen Senior Frontend Engineer brauchen, oder wo ein Ablauf heute scheitert.

### German expansion and Slovenian terminology

German Services copy is already the longest reading path. Any approved rewrite should shorten repeated review explanations. “Barrierefreiheit,” “Performance” and “Festpreis” can stay as search terms in body copy even if the page name changes. Slovenian should keep “uporabniški vmesnik” for the interface and “arhitektura” for architecture, and should not introduce “vodim ekipo.” “Neodvisni svetovalec” remains accurate for the sole-proprietor consulting role.

Responsive implication: test the recommended German headline at 320 and 390 before publication. If it wraps poorly, use the shorter alternative “Ich verantworte das Frontend bestehender Produkte und liefere Funktionen weiter, während das System besser wird.”

## Early positioning release

Phase 01 proposed 14–26 focused hours for inquiry repair plus narrative and evidence on the current layout. This phase reassesses that proposal. Estimates remain focused hours, excluding owner waiting and translation sign-off.

### Review of the named items

- **IMP-01.** Still open. Asset confidentiality was not re-audited here. No public release should proceed until Rene records a disposition. This is a gate, not a copy task.
- **IMP-02.** Phase 01 reproduced first-visit notice overlap. This phase did not re-render the site. Source still uses a cookie notice. Treat the defect as unresolved until a later isolated check.
- **IMP-03.** Independently confirmed in source. `useContactForm` restores a module-level draft on mount and returns before reading `service` from the query. A later explicit topic can lose to a pristine draft.
- **IMP-04.** Independently confirmed in source. The message field’s `aria-describedby` points only at the hint. Invalid submit can append punctuation to the alert. Placeholder contrast was not re-measured.
- **IMP-05.** Still the main content gap. Candidate copy is now drafted and unapproved.
- **IMP-06.** Still valid. The simulation and the implementation use different identity models. A text explanation can ship before any interactive rebuild.
- **IMP-07.** Still required beside IMP-02–04. CI currently runs lint, format, types, Node tests and build. Browser suites are not the CI gate.
- **IMP-08 and IMP-09.** Still owner reviews. Copy must not change commitments, CV facts or legal text without them.
- **IMP-11 and IMP-12.** Useful companions if a copy release touches headings or metadata. TechStack still exposes an `h4` group title under an `h2`.

### Smallest professionally valuable early release

A copy-only change on a path that can hide the first action or drop inquiry intent is not professionally sufficient. The smallest valuable release is therefore two slices on the current layout, after IMP-01 disposition:

**Slice A · Inquiry path.** IMP-02, IMP-03, IMP-04, with IMP-07 coverage.

**Slice B · Approved narrative.** IMP-05 and IMP-06, with IMP-11 and IMP-12 if headings or metadata change. IMP-08 and IMP-09 checks for any affected statement. Prices and terms stay.

Going directly to the comprehensive redesign would spend concept and architecture effort before the inquiry path works and before the story is approved. That path remains Phase 03 after this review. It is the wrong first public step.

### Slice A assignments

**IMP-02 · Notice placement**

- **Objective.** Keep the first action and contact controls visible on a first visit.
- **Scope.** Notice layout and focus return. No consent-model change unless Rene asks.
- **Benefit.** The team CTA can be used.
- **Effort.** 3–6 h.
- **Dependencies.** None from copy.
- **Risks.** Layout jump, focus trap, misleading control.
- **Acceptance.** Focused controls remain visible at 320, 390, 768 and 1440 in three locales and both themes.
- **Verification.** Isolated render, keyboard, clean storage. No live sends.
- **Rollback.** Revert the notice layout commit.
- **PR boundary.** Notice only.

**IMP-03 · Contact intent**

- **Objective.** An explicit topic wins over a restored draft.
- **Scope.** Form state, query, draft restore.
- **Benefit.** Health Check and team links keep their meaning.
- **Effort.** 2–5 h.
- **Dependencies.** None.
- **Risks.** Lost typed fields, loops.
- **Acceptance.** URL, topic, website field and synthetic payload agree across fresh, draft, back and locale cases.
- **Verification.** Synthetic form tests. No live sends.
- **Rollback.** Revert the form-state commit.
- **PR boundary.** Contact intent only.

**IMP-04 · Accessible contact**

- **Objective.** Errors are associated, announced once, and placeholders meet contrast.
- **Scope.** Message hint and error, alert text, placeholder color.
- **Benefit.** Recovery from invalid submit.
- **Effort.** 1.5–3 h.
- **Dependencies.** Same synthetic coverage as IMP-03.
- **Risks.** Duplicate announcements.
- **Acceptance.** Keyboard and assistive checks on required fields and failed CAPTCHA; placeholder contrast at least 4.5:1.
- **Verification.** Source, synthetic tests, isolated render. Screen-reader sign-off may remain owner-side.
- **Rollback.** Revert the form accessibility commit.
- **PR boundary.** May share a PR with IMP-03 if the diff stays reviewable.

**IMP-07 · Regression coverage**

- **Objective.** Browser expectations match the current product.
- **Scope.** Smoke and first-visit paths. No new packages unless authorized.
- **Benefit.** A green Node suite cannot hide a broken inquiry.
- **Effort.** 3–6 h.
- **Dependencies.** IMP-02–04.
- **Risks.** Install side effects; mismatched historical tests.
- **Acceptance.** Documented CI scope; unseeded notice path; topic intent; zero real sends.
- **Verification.** Update tests; run only authorized isolated suites.
- **Rollback.** Revert test changes with the related fix if needed.
- **PR boundary.** Tests with the inquiry repair, or immediately after.

### Slice B assignments

**IMP-05 · Narrative**

- **Objective.** The first screen states the handover.
- **Scope.** Approved EN/SL/DE copy in existing sections. No new routes.
- **Benefit.** Founders and recruiters see the role without assembling it.
- **Effort.** 2–4 h now that candidate copy exists, plus owner review.
- **Dependencies.** D09 wording approval.
- **Risks.** Over-claiming scope or management.
- **Acceptance.** Three languages state what can be handed over, one example, its limit, and a team inquiry.
- **Verification.** Locale review, isolated render.
- **Rollback.** Revert copy.
- **PR boundary.** Copy and metadata only.

**IMP-06 · Text evidence**

- **Objective.** A reader can see the retry decision without playing the lab.
- **Scope.** Short explanation, test pointer, simulation label.
- **Benefit.** CTO and EM proof.
- **Effort.** 2–3 h.
- **Dependencies.** IMP-05; IMP-01 if any asset is shown.
- **Risks.** Implying production reliability.
- **Acceptance.** Simulation, implementation and tests are distinguishable. Synthetic tests still pass.
- **Verification.** Copy review against `idempotency.test.ts`.
- **Rollback.** Revert the section.
- **PR boundary.** May share the narrative PR.

**IMP-11 and IMP-12.** Include heading order and metadata alignment if Slice B touches those surfaces. Effort 1–2 h and 2–4 h. Separate PRs if the copy diff would otherwise mix concerns.

### Combined estimate and recommendation

Inquiry repair remains about 9.5–20 h. Narrative, evidence and companions about 7–13 h after this draft. Combined early release: **16–28 focused hours**, slightly wider than Phase 01 because inquiry defects are still present and copy approval is a separate wait. Shared verification can still pull the total toward the lower half.

**Recommendation.** After Rene reviews this document, authorize Slice A and Slice B as the early release, on the current layout, with current prices and terms. Do not start the visual redesign first. Do not implement either slice until that authorization.

## Approvals still required

Tracked copy keeps the client anonymous. Any public example from current client work needs D09. Candidate copy in this document is unapproved. Prices, AI terms, reply windows and legal statements stay until D10 and IMP-08. CV and email reconciliation stays with IMP-09. Cursor does not publish, deploy or change commercial policy.
