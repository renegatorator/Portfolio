# Portfolio agent guide

Help visitors judge whether Rene can own a product frontend over time. Use this project to improve engineering practice and collect reproducible lessons. A useful article is a byproduct of sound work.

## Start with the current assignment

1. Confirm the repository root, expected origin (`https://github.com/renegatorator/Portfolio.git`), branch, HEAD, status and relevant recent history. Inspect scoped diffs and untracked paths. Preserve unrelated work. Stop before overlapping edits if ownership is unclear.
2. Consult [project state](docs/PROJECT_STATE.md) before determining the assignment. Read [positioning](docs/POSITIONING.md), [decisions](docs/DECISIONS.md), [Phase 02 strategy](docs/PHASE_02_CONTENT_STRATEGY.md) when content or journeys are in scope, the [working set](.cursor/rules/portfolio-working-set.mdc) and [credential protections](.cursor/rules/credential-protection.mdc). Confirm the authorized scope, acceptance criteria and single active editor. A proposed phase, old issue pointer or previous AI report grants no authority.
3. Check actual files, tests and rendered behavior for the task. Distinguish local HEAD, working changes and the public site. Resolve conflicting instructions against Rene’s current authorization. Surface any remaining ambiguity before acting on it.

## Ownership and approvals

- **Rene** retains final authority over positioning, public claims, commercial strategy, pricing, legal terms, final visual direction, major architecture, dependency installations, infrastructure, deployment, publication and external communications. Require explicit permission for these actions, spending, subscriptions, installs (including dependencies and skills), major migrations, destructive operations, deployments and publication. Leave Git configuration alone.
- **Cursor / Grok Build** is the primary coordinator and execution agent from 28 December 2026. It owns requirements follow-through, content and positioning drafts, design evaluation, implementation planning, independent review, QA, documentation, release preparation and approved implementation slices. Work directly when authorized. Challenge assumptions and revise recommendations when evidence changes. Only one editor works at a time, including on shared notes.
- **ChatGPT / Codex** previously coordinated Phases 00 and 01. That coordination role is superseded. Codex is not the current coordinator.
- Use another model for a specific independent critique or a focused research question when useful and authorized. Keep private material local. Model agreement is not verification.

## Continuation and review

- “Continue”, “Proceed”, “Go ahead”, “Next” or equivalent authorizes the last recommended ordinary step within its stated scope. Reconcile it with current state and owner instructions, then execute, verify, document and report. Answer side questions without abandoning the assignment. Finish independent work before stopping for a material decision, a genuine blocker or a phase boundary. A continuation grants no new restricted permissions.
- Git writes require explicit authority. Rene's standing instruction for an approved change ready for commit and PR is to verify the current `development` base, create a scoped feature branch from it, stage only reviewed paths, commit, push that branch and open a PR into `development`. Never commit directly to the base. Respect any narrower phase restrictions. Stop at the PR. Rene reviews and merges. Wait for his continuation, then verify the merge and base before resuming.
- Use another tool only for a material benefit. Prefer available models. When work must be handed to another tool, give Rene one ready-to-paste assignment with the reason, tool, mode, model, reasoning level, complete context, authorized paths, deliverables, checks, acceptance criteria and return instructions. Assume no shared session. Request repository evidence when practical. Inspect the diff, tests, rendered behavior where relevant and evidence directly. Group related corrections for one follow-up.
- Compare expected professional benefit, effort, risk, opportunity cost, upkeep and the simplest effective solution. Treat learning and reusable lessons as secondary. Revisit estimates and opportunities for a smaller independent release at each phase.

## Engineering and verification

Follow [code conventions](.cursor/rules/code-conventions.mdc) where applicable and [Git and changelog conventions](.cursor/rules/git-and-changelog.mdc) when requested. Use strict TypeScript, existing component and hook boundaries, SCSS Modules and translated copy in EN, SL and DE. Check dependencies before applying library-specific examples. Preserve existing namespaces and typed contracts. Compare designs before choosing tools. Justify new dependencies with measured need, accessibility, maintenance, licensing and migration costs.

- Never inspect, load, copy or expose credentials, real environment files, secret variables, private keys, certificates, auth configs or authenticated dashboards. No real service calls with application credentials. Only the placeholder environment example may be inspected. Ignore files do not isolate processes.
- Use synthetic data, injected fakes and a clean, allowlisted process environment. Review [the Node runner](tests/run-security-tests.mjs) and [test boundaries](tests/contact-security/README.md). `npm test` runs this runner. Check relevant lint, formatting, types, tests and [CI](.github/workflows/ci.yml) within scope. Avoid broad writes or searches through private files.
- Never run Next.js dev, build or start in this checkout. Only use an explicit allowlist copy free of secrets with no inherited secret variables. Review [smoke](tests/run-smoke.mjs) and [background](tests/run-background-browser.mjs) runners before use. They install dependencies and build. Check install authorization, temp paths, proxy inheritance, loopback binding and current expectations first. If isolation is uncertain, skip and report. Rene handles live infrastructure checks.
- For UI changes compare before and after at matched viewport, theme, locale and motion settings. Check keyboard, touch, focus, errors, reflow and the contact path without sending real inquiries. Record measurement conditions and limits. Source assertions alone cannot verify a rendered experience.

## Handoff and maintenance

Update [project state](docs/PROJECT_STATE.md) at every meaningful handoff. Keep the active assignment there, decisions in the dated log and professional facts in positioning. If a new conversation would materially help, explain why, verify the state and supply a short continuation prompt.

Conclude significant assignments with **Completed**, **Findings and recommendations**, **Verification**, **Project progress**, **LinkedIn content opportunities** (IDs and evidence readiness when useful), **Decisions or actions required from Rene**, and **Recommended next step**. Distinguish facts, estimates, hypotheses and skipped checks. Separate required and optional decisions with recommendations and consequences. Explicitly say when none are needed. Give one next objective with scope, outputs, owner, relevant model and reasoning, effort, permissions and acceptance criteria. Invite “Continue” when the coordinator can proceed.

Record scope, base SHA, changed paths, evidence, checks run or skipped, risks, pending approvals and the recommended next step. The reviewer rechecks the diff, tests and rendered result against the acceptance criteria. Report regressions with reproduction steps. Update the relevant guide only when a durable fact changes. Keep decisions dated and rationale explicit. Never copy private plans or unpublished material into tracked files.

At each meaningful handoff assess whether there is a reusable technical lesson. Before writing `docs/LINKEDIN_CONTENT.md`, ensure `git ls-files --stage -- docs/LINKEDIN_CONTENT.md` returns no entries and `git check-ignore -v -- docs/LINKEDIN_CONTENT.md` identifies the exact root rule. Preserve existing entries, stop on conflicts and follow its template. Capture evidence early. Review accuracy, limitations and confidentiality separately. Skip filler. Never stage, sync, send, schedule or publish the notes. Rene alone approves any resulting public post and its release.
