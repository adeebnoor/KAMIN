# Task 47: CI, deploy and CSP use the same versions and the same rules

**Phase:** CPIT-498 · **Branch:** `chore/ci-deploy-consistency` · **Depends on:** Task 46 · **Size:** S · **Supervisor approval:** not needed

## User story
> As a team member, I want the site that students open to be built from exactly the versions our tests passed on, with one security policy everywhere, so that a green CI really means a safe deploy.

## Why
The 2026-11-13 audit listed these as open (U3, U4, C14). They are still true today and get riskier as the rebuild adds code.

## Current state (measured)
- `.github/workflows/pages.yml:13,21`: `runs-on: ubuntu-latest`, `npm install --no-audit --no-fund`. `render.yaml:5`: `npm install … && npm run build`. CI (`ci.yml`) uses `npm ci` on `ubuntu-24.04`.
- `vercel.json:27`: CSP `script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' blob:`. `index.html:10`, `render.yaml:76` and `scripts/security-headers.mjs` have no `'unsafe-inline'` for scripts. Three hand-written copies of one policy.
- `.npmrc`: `onnxruntime-node-install-cuda=skip` makes npm print "Unknown project config … will stop working in the next major version" on every command (seen on `npm audit` today).
- `.github/workflows/visual-baselines.yml:19`: `timeout-minutes: 20` (CI needed 30); `${{ github.ref_name }}` is written straight into shell lines.

## Required
1. `pages.yml` and `render.yaml` use `npm ci --no-audit --no-fund`; `pages.yml` runs on `ubuntu-24.04`.
2. One CSP source: `scripts/security-headers.mjs`. `vercel.json` and `render.yaml` headers are generated from it by `scripts/prepare-hosting.mjs` (or checked against it), and `index.html`'s meta CSP is checked equal to it. Drop `'unsafe-inline'` from Vercel's `script-src` unless the build needs it; if it does, say which inline script and add it to all three with a hash instead.
3. Remove the unknown `.npmrc` key; if `onnxruntime-node` still tries to download CUDA, set the documented environment variable in the workflows instead (and say which in the PR).
4. `visual-baselines.yml`: timeout 30; pass `github.ref_name` through an `env:` variable and quote it.
5. Extend `tests/deploymentConfig.test.js` / `tests/hostingConfig.test.js`: all workflows and `render.yaml` use `npm ci`; the CSP in `vercel.json`, `render.yaml`, `index.html` equals `securityHeaders['Content-Security-Policy']`.

## Files
- `.github/workflows/pages.yml`, `.github/workflows/visual-baselines.yml`, `render.yaml`, `vercel.json`, `index.html` (meta only if it differs), `.npmrc`, `scripts/prepare-hosting.mjs`, `scripts/security-headers.mjs`
- Tests: `tests/deploymentConfig.test.js`, `tests/hostingConfig.test.js`

## Acceptance criteria
- `npm audit` prints no "Unknown project config" warning.
- The new config tests fail if any of the three CSP strings is edited alone.
- CI and the Pages workflow pass on the PR (Pages only runs on `main`: say so in the PR and check the first run after merge).

## How to verify by hand
`grep -rn "npm install" .github render.yaml` finds nothing. Open the built `dist/` with `npm run preview`; DevTools → Network → the document's response headers (Render/Vercel) and the meta CSP show the same policy.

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
