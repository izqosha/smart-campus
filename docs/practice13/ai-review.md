# Task #07 – Simulated AI-agent review of PR "fix/duration-feedback"

Mode: **read-only**. The assistant (Claude) read the PR diff (`src/booking.ts`, `src/duration-feedback.test.ts`, `docs/practice13/*`) and the files it touches. It did not push, approve or merge anything.
Three simulated reviewer roles: **Security**, **Performance**, **Tests**. Every finding was then checked by a human against the code or by running `npx vitest run`.

Severity: High / Medium / Low / Info. Status: **Confirmed** (verified in code or by a test), **Unverified** (plausible, not yet checked), **Unsupported** (checked and false).

| # | Role | File:line | Finding | Severity | Status | How it was verified |
|---|------|-----------|---------|----------|--------|---------------------|
| S1 | Security | `src/booking.ts:58` | The new message interpolates only numbers (`duration`, `MAX_DURATION`, `start + MAX_DURATION` via `toHHMM`). No user-typed text reaches the string, so there is no injection risk. React also escapes text. | Info | Confirmed | Read `evaluateDetailed()`: inputs are `Minutes` (numbers) parsed by `toMinutes()` in `src/validation.ts:6` |
| S2 | Security | whole diff | No secrets, keys, env vars, network calls or new dependencies were added. `.gitignore` excludes `.env`, `node_modules`, `dist`. | Info | Confirmed | `git diff main --stat`; grep for `key|secret|token|password` returned nothing |
| P1 | Performance | `src/booking.ts:58` | `toHHMM()` is called only on the `TOO_LONG` path; constant time, no extra renders. | Info | Confirmed | Code reading |
| P2 | Performance | `src/booking.ts:23`, `src/fixtures.ts:5`, `src/validation.ts:16` | Three copies of the same HH:MM formatter. Not a speed problem, but duplicated code. | Low | Confirmed (out of scope) | grep; left for a follow-up issue so this PR stays small |
| T1 | Tests | `src/duration-feedback.test.ts` (D01–D03) | 0, 120 and 121 minutes are covered with reason codes, not only true/false. | Info | Confirmed | `npx vitest run` → 60/60 passed |
| T2 | Tests | `src/duration-feedback.test.ts` (D04) | D04 pins the full message text, so any wording change breaks the test. Acceptable because the wording *is* the requirement of #1, but it is brittle. | Low | Confirmed | Changed one word locally → D04 failed, reverted |
| T3 | Tests | `src/llm/explain.ts:12`, `src/llm/mockAdapter.ts:14` | The "Explain availability" texts still hard-code "120-minute maximum" instead of using `MAX_DURATION`. If the limit ever changes they will drift. | Low | Confirmed (pre-existing, out of scope) | grep `TOO_LONG` |
| T4 | Tests | `src/booking.ts:58` | AI claim: "`start + MAX_DURATION` can pass 1440 and show an end time like 24:30." | Medium (as claimed) | **Unsupported** | The `OUT_OF_DAY` check (`booking.ts:52`) runs first, so `end ≤ 1440`; `TOO_LONG` means `start + 120 < end ≤ 1440`. The suggested time is always ≤ 23:59. |
| T5 | Tests | `src/App.tsx:313` | AI claim: "screen readers will not announce the new message." | Medium (as claimed) | **Unsupported** | `ResultPanel` already has `role="status"` and `aria-live="polite"` (`App.tsx:314-315`) |
| T6 | Tests | `src/App.tsx` | No UI-level (component) test renders the 121-minute message; only unit tests and manual screenshots cover it. | Low | Unverified | Would need React Testing Library, which is a new dependency (not allowed by AGENTS.md) |

## Summary
- No High or Medium finding survived verification. Two AI claims (T4, T5) were **rejected** after checking the code. This is why AI findings are never accepted without independent verification.
- Follow-ups (not in this PR): deduplicate the HH:MM formatter (P2) and use `MAX_DURATION` in the explanation texts (T3).
