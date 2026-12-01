# Task 48: A clean repository and tests that wait for the screen, not for the clock

**Phase:** CPIT-498 · **Branch:** `chore/repo-hygiene` · **Depends on:** Task 47 · **Size:** S · **Supervisor approval:** not needed

## User story
> As a team member, I want `git status` to stay clean after running the tests, no stray files in the repo, and tests that cannot pass by luck, so that every PR in the rebuild shows only its own changes and a green run means the feature works.

## Why
The rebuild produces about 25 PRs. Generated screenshots in Git, CRLF/LF differences and timing-based waits would add noise or false greens to every one of them.

## Current state (measured)
- `undefined/`: 26 tracked files (stray screenshots from `b47d839`; the folder name is an undefined path variable).
- `design-review/`: 8 tracked PNGs, rewritten by `e2e/redesign.spec.js` on every run.
- `e2e/zz-probe.spec.js`: untracked, but `npm run e2e` picks it up (4 CPU-throttled tests per project, 120 s each) and `npm run test:report` would count it.
- Fixed waits: `e2e/color-scheme.spec.js:61`, `e2e/my-data.spec.js:84`, `e2e/plain-copy.spec.js:9` use `waitForTimeout(150)` before measuring a lazy screen. `settle()` in `e2e/nav.js` is the correct pattern.
- `.gitattributes` pins LF for eval JSON only; Windows checkouts are CRLF (`core.autocrlf=true`).
- `playwright.config.js:7`: `retries: 1`; a test that passes on retry is "flaky" but CI is green.

## Required
1. `git rm -r --cached undefined design-review` and add both to `.gitignore`. `e2e/redesign.spec.js` writes to `test-results/design-review/` instead.
2. Move `e2e/zz-probe.spec.js` out of the repo folder (it is the owner's local probe: move it to a folder outside `KAMIN`, do not delete its content), and add `e2e/zz-*.spec.js` to `.gitignore` and to `testIgnore` in `playwright.config.js`.
3. Replace the three `waitForTimeout(150)` calls with `settle(page)`. If a test now fails, the screen has a real problem: fix the screen in this task only if it is one line, otherwise mark the test `test.fixme` **with a linked follow-up issue** and list it in the PR (never silently).
4. `.gitattributes`: `* text=auto eol=lf` plus `*.png binary`, `*.webp binary`, `*.pdf binary`; run `git add --renormalize .` in its own commit so the PR shows which files changed.
5. `e2e/history.spec.js:93` and `:97`: read the address with `await expect.poll(() => appParam(page)).toBe(…)` (today's run: failed on the phone project, flaky on desktop). Search `e2e/` for other one-shot `expect(appParam(page))` reads right after a click and poll them too.
6. Keep `retries: 1`, but make `scripts/test-report.mjs` show the flaky count on `public/tests.html` and fail `--check-committed` when it is above 0 on `main` (print the test names).

## Files
- `.gitignore`, `.gitattributes`, `playwright.config.js`, `e2e/redesign.spec.js`, `e2e/color-scheme.spec.js`, `e2e/my-data.spec.js`, `e2e/plain-copy.spec.js`, `e2e/history.spec.js`, `scripts/test-report.mjs`, `scripts/test-report-lib.mjs`, `tests/testReport.test.js`
- Removed from Git: `undefined/**`, `design-review/**`

## Acceptance criteria
- After `npm test && npm run build && npm run e2e`, `git status` shows no modified or new file.
- `git ls-files undefined design-review` prints nothing.
- `grep -rn "waitForTimeout(150)" e2e` prints nothing.
- On Windows, `npm test` gives the same counts as CI.

## How to verify by hand
Clone the repo fresh on Windows, run the three commands above, then `git status`: clean.

## Fixed rules (do not break)

- **No external APIs.** No remote AI models (OpenAI, Gemini, Claude, ...), no external data services, no `fetch` to any outside domain, no API keys. `tests/networkGuard.test.js` and `e2e/no-external-requests.spec.js` must stay green.
- **Everything runs in the browser.** No backend, no server-side model.
- **No personal data from transcripts anywhere.** A student's name, student number, nationality and national ID (NID) are never stored, logged, shown, exported, or put in a file name, an audit line, an error message, a test or a fixture. Only COLLEGE, MAJOR, DEGREE, STATUS (and STUDY MODE) are read from "STUDENT INFORMATION". Every fixture and example uses made-up data. The privacy guard test (`tests/transcriptPrivacy.test.js`, from Task 53) must stay green.
- **The college comes from the transcript.** No college dropdown. If the college is not recognised, keep the raw text, show the short "We couldn't recognise your college" note with its one-tap fix, and never fail.
- A course grade is a **clue** to an expected learning outcome, never a guarantee of mastery. The approved Task 03 sentences stay word for word.
- No uncalibrated percentages or numeric scores shown to students. Evidence levels stay ordinal.
- Every claim keeps its source. Simplifying never removes a safeguard: consent text (word for word), evidence source, delete/withdraw options stay, in shorter words or behind "Details" / "Why?".
- Arabic (RTL) and English both work. Phone at 360px has no horizontal page scroll. Keyboard and screen reader work; axe shows no new violations. No technical IDs (`urn:kamin:...`) or developer terms visible outside "Technical details".
- Initial bundle stays under the approved 228 KiB gzip (`node scripts/check-performance.mjs` runs in `npm run build`; 224.3 KiB measured today). The new interface (`src/ui2/`) and every new heavy part load with `lazy()`.
- `e2e/usability-budget.json` (Task 15/30): clicks and choices may only go **down**. If a route changes on purpose, update the budget and give the reason in the PR.
- Use the Task 13 tokens (`src/tokens.css`) for spacing; `tests/designTokens.test.js` rejects hard-coded spacing. Brand colours, fonts and logo stay exactly as in `public/brand.css`.
- **Branch from the updated `main`, one task at a time.** `git switch main`, `git pull`, then `git switch -c <branch in the title line>`. If local `main` holds commits that are not on GitHub, use `git fetch origin` and `git switch -c <branch> origin/main` instead. One PR per task; it is reviewed and **merged before the next task starts**. Never push to `main`. If the change touches consent wording, evidence or trust rules, the ontology, or real student sessions, write **Needs supervisor approval** in the PR description and do not merge before the approval.
- Run `npm test` before you start (green) and after; run `npm run build` and `npm run e2e`. Add tests for every new behaviour. Never skip, disable or delete an existing test; if one must change, explain why in the PR. When test counts change, regenerate `public/tests.html` from the CI reports of the branch commit (`npm run test:report`), as earlier tasks did; CI's `--check-committed` step fails otherwise.
- Write a log file `log/task-NN.md` in the same format as the existing ones (why, what changed, files, results, how to undo) and add a row to `log/README.md`.
- Measurements in this file were taken on 2026-11-17 on local `main` `3766839` (= `origin/main` `71962cb` plus Task 38b and Task 40), with a build of that commit, Playwright Chromium on Windows, the synthetic example, 1366×768 English and 390×844 Arabic. Parser numbers come from synthetic, made-up rows. If code has moved, search by name.
