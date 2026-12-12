# Contact security regression tests

Run the suite with:

```bash
npm test
```

The command exits non-zero when a test fails. It is the same command used by `.github/workflows/ci.yml`.

## What the suite runs

Node's built-in test runner executes the TypeScript tests through `tsx`. No Jest or Vitest dependency is installed.

The tests call the contact route, CAPTCHA verifier, abuse-control module, and email sender. reCAPTCHA and Resend are mocked. Nothing in the suite calls Google, Resend, or Upstash.

The production Lua scripts in `src/server/contact/contactAbuseScript.ts` are executed by Fengari, an in-process Lua 5.3 VM. A small command store implements the Redis operations those scripts use (`GET`, `SET`, `DEL`, `PEXPIRE`, `ZADD`, `ZCARD`, `ZSCORE`, `ZREMRANGEBYSCORE`). A runtime error leaves writes that already succeeded. Redis does not roll those writes back, and this store does not either. Each script runs to completion before the next one starts, so another caller cannot interleave. That is the single-threaded Redis model, not a transaction and not Upstash's lock.

There is no Redis server and no Redis service in CI. The approved plan adds `tsx` and the test command to the existing workflow, and does not add system infrastructure.

## Why credentials are unnecessary

`npm test` starts Node with an allowlisted environment. Application secret variables are not copied into that process. The suite then deletes the same names if they are still present. Abuse protection, CAPTCHA, and email delivery receive synthetic configuration or injected fakes. `.env.local` is never read.

Do not point this suite at a real Upstash database, Resend account, or reCAPTCHA secret.

## Guarantees covered

- Request validation, unsupported methods, and generic client errors.
- Server-side reCAPTCHA success, rejection, score boundary, hostname allowlist, timeout, and provider failure. The send route checks CAPTCHA once and does not deliver email when it fails.
- All eight approved limits, rolling windows, exact boundaries, separate addresses, and duplicate event ids. Production thresholds are passed through the real argument builders. Synthetic thresholds are passed only into the real Lua scripts when another production cap would hide the limit under test.
- Confirmation suppression, leftover volume, inquiry rejection, and no refund after a provider failure.
- Idempotency retention anchored to the original deadline, stale claim rejection, busy duplicates, and keyed retries.
- Inquiry and confirmation payloads, including a fixed confirmation body and separate idempotency keys.
- Missing or invalid configuration, Redis errors, quota exhaustion, malformed script results, wrong key types, and failed delivery persistence. Those paths do not send email.
- Distinct `production`, `preview`, and `development` key prefixes, hashed IP and recipient identifiers, and bounded record retention.

## Relationship to the live Upstash check

The manual script `p1-04-live-redis-verify.mjs` is local-only. Its accepted result showed that the real Upstash primary can run these Lua scripts, including a small concurrent volume check. This suite does not repeat that live call.

This suite does not prove Upstash's global lock, multi-region behavior, or exactly-once inbox delivery. A repeated submission after the 24-hour retention window can be treated as a new submission. Separate key prefixes are not database access control: one credential for the shared database can read every prefix.

Concurrent tests here are deterministic because each `EVAL` finishes before the next begins. They show that one script reserves a shared slot atomically inside this process. They are not evidence of distributed concurrency. The live run remains that evidence.

The route declares a 64kb body limit. The framework's 413 response was checked during P1-03. This suite does not start `next dev` or `next start`, because those commands load environment files.

A contact address must be one mailbox. `isSingleContactEmail` rejects a second address, a comma, semicolon, or colon, angle brackets, control characters, and a domain with an empty label or a leading, trailing, or doubled dot. The same check is used by the form, the send route, and address normalization. A rejected address is HTTP 400 before Redis, CAPTCHA, or email delivery. The client check is only for the person filling in the form. The server checks the address again.

## Local prerequisites

Node.js 20.9 or newer, which is the CI runtime, and `npm ci`. Next.js 16.2.6 requires Node.js 20.9 or newer. `tsx` 4.20.6 runs on Node.js 18 or newer. Fengari 0.1.4 is plain JavaScript and does not declare an engine. No Redis install, no extra account, and no GitHub secret.
