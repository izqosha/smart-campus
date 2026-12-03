# Task #08 – Hypothetical background-agent task for Issue #2

## Goal
Add focused regression tests for duration boundaries (0, 120, 121 minutes) and re-check overlap, blocked room, adjacent intervals and booking immutability. Closes #2. **Tests only, no product code changes.**

## Inputs
- Repository `izqosha/smart-campus`, base branch `main` (read-only for the agent)
- Issue #2 text and acceptance criteria; `AGENTS.md` (AC1–AC6, engineering rules)

## Allowed files
- Create: `src/duration-feedback.test.ts`
- Create: `docs/practice13/test-log-agent.txt`
- Read only: everything else in `src/`, `package.json`, `AGENTS.md`, `README.md`
- **Forbidden to edit:** `src/booking.ts`, `src/fixtures.ts`, `src/App.tsx`, `src/llm/*`, `package.json`, `package-lock.json`, `.gitignore`, any CI or config file

## Allowed commands
- `npm ci`
- `npx vitest run`
- `npx tsc --noEmit -p tsconfig.app.json`
- `npm run lint`
- `git checkout -b agent/issue-2-duration-tests`, `git add`, `git commit`, `git push origin agent/issue-2-duration-tests`
- Not allowed: `npm install <new package>`, `git push origin main`, `git merge`, `git push --force`, `npm publish`, any deploy command

## Runtime and sandbox
- Isolated cloud container, Node.js 18+, fresh clone, no access to the developer's machine
- Network: only the npm registry (for `npm ci`) and GitHub (for the push); everything else blocked
- Time limit 15 minutes; stop and report if exceeded
- No secrets: no `.env`, no API keys, no tokens other than a short-lived token that can only push to `agent/*` branches and open a PR
- No production data, no hosting/deploy credentials (Bolt, Appsmith), no booking data changes

## Required output
1. Branch `agent/issue-2-duration-tests`
2. Diff limited to the allowed files
3. Test logs: full output of `npx vitest run` before and after, plus `tsc` and `lint`
4. A pull request into `main` that links `Closes #2`, lists changed files, test evidence and risks
5. A short report: what was added, what was not done and why

## Human approval gate
- The agent cannot approve or merge its own PR. Branch `main` requires 1 human approval and passing tests.
- Reviewer (Zarina) checks: only allowed files changed, no existing assertion removed or weakened, tests really fail when the rule is broken (e.g. change `MAX_DURATION` to 121 locally → D03 must fail), all tests pass.
- Decision recorded in the PR: approve / request changes / reject, with a reason.

## Rollback
- Before merge: close the PR and delete the `agent/*` branch; `main` is untouched.
- After merge: `git revert <merge-commit>` in a new PR, reviewed and approved the same way; re-run `npx vitest run` on `main`.
- If the agent touched a forbidden file or ran a forbidden command: reject the PR, revoke the agent token, document the incident in the issue.
