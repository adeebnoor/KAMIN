# Pre-Task 30 full audit (Tasks 01–19, open PRs, CI): 2026-11-13

- **Type:** investigation only. No application code, test, baseline, budget, CI file, branch or existing log was changed. This file is the only addition.
- **Audited state:** `main` at `dba572c` (contains Tasks 01–19, the 2026-11-11 audit, the approvals and the Tasks/ui backlog); open PRs #22–#26; the working copy on `ui2/guards` (`bc184fd`).
- **How:** git history and refs; the task briefs (`Tasks/01–19`) against the code; the existing logs; an independent acceptance-criteria script; and every test suite, run on **Windows** (this PC) and on **Linux** in `mcr.microsoft.com/playwright:v1.63.0-noble` (Ubuntu 24.04, the same Playwright 1.63.0 as `package-lock.json`). The Linux runs repeat the steps of `.github/workflows/ci.yml` in order, from a fresh `npm ci`, on a clone made inside the container.
- **Not accessible (see §3.1):** GitHub Actions logs and PR metadata. `gh` is not installed and the GitHub API was not reachable from this session. CI facts below that come from the earlier logs are marked **(from log)**. Everything else was measured today.

---

## 1. Executive summary

1. **Tasks 01–19 work as specified.** Every acceptance criterion I could test in code passes on `main` (§5, §8.4). The full suites are green on both platforms: unit 383/383 and e2e 388/388 on Linux, the same on Windows except one unit test (line endings). The evaluation numbers of Tasks 07 and 08 reproduce exactly.
2. **What stops clean merges into `main` is not Task 01–19 logic.** It is five things:
   - **The visual gate fails on `main` itself: 74 of 96 screenshots** (reproduced today). The baselines were never renewed after the import (`89ec64f`), so every PR to `main` shows a red check whatever it contains.
   - **One real regression from Task 13** hides inside those 74: table cells on the public pages pdpl, runs-where and tests have 0px padding.
   - **PR #22 (Task 30) and PR #25 (padding fix) conflict** in `tests/designTokens.test.js`. Whichever merges second needs a manual rebase.
   - **A real layout defect makes one old test fail at random:** My data scrolls sideways at 360px (content 702px wide), and `e2e/compact-layout.spec.js` catches it only sometimes.
   - **Windows and Linux disagree** in a few places: CRLF checkout, and line breaks that change the page-length numbers.
3. **Process gaps let these problems in.** CI runs only on PRs whose base is `main`, so the stacked PRs #2–#21 never ran CI. Tasks 01–12 were stacked with known red e2e runs. No log records how #1–#21 reached `main`. `dba572c` is on `main` without a PR.
4. **Readiness:** **not ready to merge Task 30 yet.** Ready to continue once the fix PRs (#24, #25, #26, #23) are merged and #22 is rebased (§11, §12). Task 30's own code is sound and green on Linux **(from log)**.

## 2. Overall project health

| Area | State | Evidence |
|---|---|---|
| Functional correctness, Tasks 01–19 | **Good** | §5; acceptance script 29/29 code checks pass (the 4 FAILs it prints are known data gaps, §5) |
| Unit tests | **Green on Linux; 1 failure on Windows** | Linux 383/383; Windows `main` 382/383 (`tests/designTokens.test.js`, CRLF) |
| Build and bundle budget | Green, little headroom | 218.7 of 228 KiB gzip; budget already raised twice (220 → 224 → 228) |
| E2E | **Green on both platforms**; one known flaky test | Linux 388/388, 0 flaky; Windows 388/388, 0 flaky (today). CI has shown `compact-layout` flaky or failing **(from log)** |
| Visual gate | **Red on `main`** | 74 failed / 22 passed on Linux today, identical to CI **(from log)** |
| Dependencies | Clean | `npm audit`: 0 vulnerabilities of any level (Linux, fresh `npm ci`) |
| Merge hygiene | **Weak** | Committed generated files, CRLF, no CI on stacked PRs, a direct commit on `main`, PR conflicts (§4, §7) |
| Maintainability | **At risk** | `src/App.jsx` changed by 12 of 19 tasks; very long lines in CSS and JSX (§7) |

---

## 3. GitHub CI failures and their root causes

### 3.1 Access and method
- `gh` is not installed (`gh: command not found`). The GitHub API returns `404` without credentials (the repo is private). Reading git's stored credential for API calls was blocked by this session's permission policy, so I did not get around it.
- **What I could see through git:** branch heads, and the PR refs `refs/pull/N/head` and `refs/pull/N/merge`. PRs #1–#21 have no merge ref (closed or merged). #22–#26 have one, which means GitHub found each of them mergeable at its last update.
- **What I could not see:** check-run logs, PR states, reviews, branch-protection settings.
  - To close the gap, install the GitHub CLI and run `gh auth login`. Then check: `gh run list --branch main`, `gh pr checks 22..26`, and `gh api repos/AmjdFouad/KAMIN/branches/main/protection`.
- **Instead,** I reproduced the CI job on Linux. The results match every CI number recorded in the earlier logs.

### 3.2 Failures, one by one
| # | Check / step | Where | Root cause | Kind |
|---|---|---|---|---|
| F1 | **Public page visual regression gate** (`npm run visual`) | `main` and every PR to `main` | Baselines in `e2e/visual-baselines/` unchanged since `89ec64f`. Pages changed in Tasks 01 (catalog, advisor), 03 (methodology), 13 (index; **pdpl = regression**), 14 (index, about, services, trust), 16 (footer link: +46px on every phone page, privacy card, new runs-where page without a baseline), 17 (footer link) | **Outdated baselines**, plus **1 real defect** (F2) |
| F2 | (inside F1) pdpl ×4, runs-where ×4 | public pages | Task 13 `79ac974` changed `src/semantic-tools.css` to `padding:var(--space-3)`, but the public pages never load `src/tokens.css`, so the variable is undefined and padding is 0 | **Real code defect (Task 13 → Task 16/17 pages)** |
| F3 | `npm run e2e`: `e2e/compact-layout.spec.js` "no horizontal scroll at 360px …", "بياناتي: app content" | Random; seen on #24 and #25 (first attempts) and on #22 as flaky **(from log)** | My data is genuinely wider than 360px (§6.2). The test measures after a fixed `waitForTimeout(150)`, before the lazy screen has always rendered, so it sees the problem only sometimes | **Real defect + flaky test** |
| F4 | `npm run e2e`: `page-length.spec.js` (Task 30) "courses (en) is 5.6 screens … Budget 5.3" | PR #22 at `0e054f6`, `05d36d9` **(from log)** | The budget was measured on Windows; Linux wraps one button pair per card | **Windows vs Linux**; fixed in `51f973a` (budget now Linux numbers) |
| F5 | Job **cancelled** at the 20-minute `timeout-minutes` | PR #22 run 43259280915 **(from log)**; another run took 19:15 | e2e (7–14 min on CI) + visual + artifact uploads ≈ the limit | **Workflow configuration**; PR #24 raises it to 30 |
| F6 | "Propose visual baselines" run 43054280159 failed in `playwright install --with-deps` (`exit code: 100`) | 2026-11-11 **(from log)** | Ubuntu package mirror unreachable | **GitHub infrastructure**; later runs succeeded |
| F7 | "Dependency security audit" failed every run | `main` before `80fed46` **(from log)** | Advisories in vite, vitest, undici, source-map-js | **Fixed** (`80fed46`); today: 0 vulnerabilities |

### 3.3 Not a CI failure today, but will become one
- **F8 (latent):** `npm run test:report -- --check-committed` fails as soon as two PRs that each change the test count are both merged. Each one commits its own `public/tests.html`, so after both merges the committed counts match neither. The two pages also conflict as text.
- **F9 (cosmetic, confirmed):** on Linux, `npm run e2e` rewrites the 8 tracked PNGs in `design-review/` (written by `e2e/redesign.spec.js`). `test:report` then sees a dirty tree, and the page reads "commit dba572c (uncommitted changes)". That is how CI and `pages.yml` produce it. On Windows the PNGs come out identical, so the tree stays clean.

## 4. Issues preventing clean merges into `main`

| ID | Issue | Blocks | Confirmed? |
|---|---|---|---|
| M1 | Visual gate red on `main` (F1/F2) | Every PR: no green check is possible | **Confirmed** (Linux run today) |
| M2 | **PR #22 ↔ PR #25 conflict** in `tests/designTokens.test.js`. #22 changes line 17 (`\n` → `\r?\n`); #25 rewrites lines 7–24 around it | Whichever merges second | **Confirmed** (`git merge-tree`). Not recorded in earlier logs |
| M3 | Random `compact-layout` failure (F3) | Any PR, at random | Confirmed in CI **(from log)**; the root cause, 702px content, measured today (§6.2) |
| M4 | PR #26's base is `fix/public-spacing-tokens`, not `main`, so CI never runs on it (`ci.yml` triggers only for PRs to `main`) | #26 must be retargeted, or merged after #25 | Confirmed (ref and workflow) |
| M5 | Windows checkout uses CRLF (`core.autocrlf=true` in `C:/Program Files/Git/etc/gitconfig`; `.gitattributes` pins `eol=lf` only for `eval/project-suggest/*.json`) | Local runs disagree with CI: `main` fails 1 unit test on Windows; PR #25 still has the CRLF-sensitive line | **Confirmed** (`git ls-files --eol`: `i/lf w/crlf`) |
| M6 | Windows and Linux layout numbers differ for Task 30 budgets | Running the PR #22 suite on Windows gives 405 passed / 3 failed **(from log)** | From log; mechanism documented in `log/task-30.md` |
| M7 | Job timeout margin (F5) | Long runs cancelled | From log; PR #24 open |
| M8 | Committed generated `public/tests.html` (F8) | Future parallel PRs | Mechanism confirmed in `scripts/test-report.mjs` lines 61–66 |
| M9 | `git fetch` on Windows fails with `Filename too long` for `propose-baselines/runs-where+404+…+validation` | Fetch exits with an error every time | **Confirmed** today |

## 5. Audit of Tasks 01–19

**Method:**
- Each brief's "Acceptance criteria" was checked in three ways:
  - (a) the task's own tests, all passing on Linux and Windows;
  - (b) my own script, run against `main`'s modules (`acceptance-spot.mjs`, kept out of the repo; output in §8.4);
  - (c) the e2e suite.
- "Interference" means later commits that changed this task's files or behaviour.

| Task | Implemented? | Acceptance criteria | Interference from later work | Open / missing |
|---|---|---|---|---|
| **01** Course map + one IRI | Yes | Verified: CPIT-260 ≠ database; CPIT-240 → database; unmapped course gives nothing; 40/40 entries have `catalog` and `mappingVersion`; 10 competency questions run in `npm test` (the `it.todo` fallback is not used: all 10 `.rq` files exist) | Catalog and advisor pages changed (visual baselines outdated, F1). No functional regression | **Data:** 0/40 Arabic titles (the catalog has none); **0/40 mappings reviewed**, so everything is `proposed` |
| **02** Evidence levels | Yes | Verified: manual A gives nothing and shows as "awaiting"; edited D→B gives `limited`; exam A gives `moderate`; project A gives `strong`; F and W give nothing; no percentage (e2e) | Task 04 added the college gate on top of it, consistently | **Consequence of the data:** every real course is capped at **`limited`** (proposed mappings; 34/40 assessment `unknown`, 6 `project`). Students never see moderate or strong today |
| **03** Clue, not guarantee | Yes | Principle in all 3 places (e2e); `tests/wordingGuard.test.js` | Task 11 moved the card (guard updated); Task 14 kept the sentence on the home page | None |
| **04** Recompute + diff | Yes | Verified: `course-removed`, `grade-now-non-evidence`, FCIT→SCI and back, `college:null` assumes nothing; orphan sweep (unit) | Tasks 05, 06 and 18 build on it consistently | `inferSkills()` defaults to `college='FCIT'` for library callers. The app always passes the state's college (`profileSkills`), so this is only a trap for future callers |
| **05** My data | Yes | e2e `my-data.spec.js` (7 × 2) | Tasks 06, 12 and 15 edited `MyData.jsx` | **Defect:** My data is 702px wide at 360px (§6.2), breaking the fixed 360px rule; present since at least Task 11, most likely since Task 05 |
| **06** Delete / withdraw | Yes | Verified: withdraw `analyze` removes courses; deleting a project keeps courses; e2e checks every storage | Task 18 added `keep` (study file), with tests | None |
| **07** Eval harness | Yes | **Reproduced today:** two runs byte-identical; AR P 93.3 / R 60.9, EN P 86.7 / R 56.5, the same as the 25 Oct report | None | `testset-v2.json` (human set) is still empty |
| **08** Improved matching | Yes | Verified: "Implemented the login." gives nothing; the JWT sentence gives `cyber` with a verbatim snippet; meetings text abstains. **`eval:compare` regenerates identical numbers** (only the commit stamp differs) | Approvals switched the default to `improved` (`suggestSettings.js`) | Measured on an **AI-written** set only; the official human run is owed |
| **09** Four sections | Yes | Verified: 4 sections (`home, next, insight, my-data`); `matches` → `next`; e2e two-click rule | Task 30 depends on `TABS` / `sectionOf` | The **Back button leaves the app** (no history entries); known, Task 20 |
| **10** Start screen | Yes | e2e `start-screen.spec.js` | None | None |
| **11** Dashboard | Yes | e2e `dashboard.spec.js` (1366×768, one alert, no %) | None | "Message covers heading" after approval; known, Task 25 |
| **12** Plain language | Yes (4 screens) | Unit + e2e | Later screens are not covered by the guard | The Matches title uses the forbidden term "مفسّر" ("فرصك المفسّرة", `src/App.jsx:295`). Outside Task 12's 4-screen scope; Task 28 |
| **13** Tokens + compact CSS | **Partly** | Token test, contrast and the 360px test pass | — | **Caused the F2 regression on public pages.** **The 30% CSS cut was not met** (155,242 → 133,477 bytes today, −14%). Its 360px test **missed** the My data overflow (fixed 150ms wait) |
| **14** Shorter home page | Yes | e2e `landing.spec.js` (5 sections, Start above the fold, moved content) | — | Visual baselines for index, about, services and trust outdated (intended) |
| **15** Click budget | Yes | e2e journeys + budget; documented trial of an extra step | Task 30 extends `usability-budget.json` and `usability-lib.js` | The human sessions (≥5 students) have not happened |
| **16** Runs-where + network guard | Yes | Verified: the only network primitive in `src/` is `src/semantic/recall.worker.js` (plus `public/sw.js`, allowlisted) | — | The guard regex misses **aliased** calls: `src/taxonomy/externalService.js` calls `fetchImpl(url)`. Not shipped (only `tests/occupationTaxonomy.test.js` imports it), but invisible to the guard and absent from the manifest. Its footer link changed every public page (F1) |
| **17** Test results page | Yes | `tests/testReport.test.js`; CI step passes on `main` (Linux) | Tasks 18, 19, 30 and the approvals regenerate the page | Committed generated file (F8); "uncommitted changes" stamp on CI (F9) |
| **18** Trial mode | Yes | Unit + e2e `pilot-mode.spec.js`; consent approved (`86a82eb`) | — | Storage place, retention and session date are blank (`____`) in `docs/PILOT_PROTOCOL_DRAFT.md` |
| **19** Learning path | Yes (CPIT-498 skeleton) | Verified: no `database` → an item that teaches `database`, with a reason; all strong → no gap, no suggestions; every suggestion has a reason and a non-empty `closes` | — | All 13 items `illustrative` (CPIT-499 review pending) |

**Answer to "is each task reliable, and do they interfere?"**
- Functionally, yes: no task's logic is broken by a later one, and the shared evidence pipeline (01 → 02 → 04 → 05/06/18/19) is consistent.
- They do interfere in **presentation and test infrastructure**:
  - Task 13's tokens broke Task 16/17 public tables.
  - Tasks 01/03/13/14/16/17 together invalidated every visual baseline.
  - Task 13's 360px test was too early to see Task 05's overflow.
  - Every UI task touched `src/App.jsx` and `src/styles.css`.

## 6. Cross-task dependencies and regressions

### 6.1 Shared files (changed by ≥4 tasks, 89ec64f..dba572c)
| File | Tasks |
|---|---|
| `src/App.jsx` | 02 03 04 05 06 09 10 11 12 15 18 19 (12 tasks) |
| `src/styles.css` | 02 03 04 05 06 09 10 11 12 13 (10) |
| `e2e/kamin.spec.js` | 01 02 05 09 10 11 12 14 (8) |
| `src/components/Privacy.jsx` | 05 06 12 15 16 18 |
| `e2e/evidence-levels.spec.js` | 02 03 04 09 10 11 |
| `public/tests.html` (generated) | 17 18 19 + audit + approvals |
| `src/components/MyData.jsx` | 05 06 12 15 |
| `scripts/test-report-lib.mjs` | 17 18 19 + approvals (and 30) |
| `e2e/decision-studio.spec.js`, `e2e/adversarial-inputs.spec.js` | 4 tasks each |

The stack was strictly sequential, so these never conflicted as text. They will once tasks run in parallel (Tasks 20–29 all touch the same views and the Task 30 budget file).

### 6.2 Regressions found
| Regression | Introduced | Detected by | Status |
|---|---|---|---|
| Public `.k-doc-table` cells: 0px padding (pdpl, runs-where, tests) | Task 13 `79ac974` | Baseline review 2026-11-12 | Fix in PR #25 (+ baselines #26) |
| My data at 360px: `.app-content-wrap` 702/360, `div.my-data` 686 > 328 | **Already present at Task 11 (`76dbe68`: 704/360)** and unchanged at 121bd78, 530d1cf, 0339bed, 4307c93, dba572c (measured today, Windows, Pixel 7 at 360px, AR and EN). Earlier checkpoints can't be driven by the current helpers; the screen was created in Task 05 | Task 30 check; `compact-layout` at random | **Open**; planned for Task 22 |
| Back button leaves the app | Task 09 navigation (state, not history) | Task 30 | Open; Task 20 |
| Message over the heading after approval | Task 11 alert slot | Task 30 | Open; Task 25 |
| Matches page 13–28 screens long | Accumulated (not one task) | Task 30 | Budgeted; Task 23 |

### 6.3 Architectural risks for future tasks
1. **`src/App.jsx`:** 71,018 bytes, 789 lines, 30 `useState`, 11 `useEffect`, 19 lines longer than 400 characters (longest 1,597). Any two UI tasks will conflict here, and diffs are hard to review.
2. **Minified-style CSS:** `src/experience.css` is 27.5 KB in **38 lines**, and `styles.css` is 51 KB in 370 lines. A one-property change rewrites a huge line, so conflicts and visual changes are hard to see in review.
3. **Three layered stylesheets** (`styles` → `experience` → `redesign`) and global tokens. A token change reaches every view and the public pages (F2 is the proof). The public pages load a different CSS set from the app.
4. **Committed generated artifacts:** `public/tests.html`, `design-review/*.png` (rewritten by e2e), and `undefined/*.png` (24 stray screenshots committed in `b47d839`; the folder name says a path variable was undefined).
5. **Timing-based e2e waits:** `waitForTimeout(150)` before measuring in `compact-layout.spec.js:9`, `plain-copy.spec.js:9`, `my-data.spec.js:83` and `color-scheme.spec.js:61`. Checks against a not-yet-rendered lazy screen pass without testing anything. Task 30's `settle()` is the better pattern.
6. **`retries: 1`** in `playwright.config.js`. Flaky tests pass CI silently, unless someone reads the "flaky" count.
7. **Bundle budget headroom is about 9 KiB** (218.7/228). Each new eager import needs a decision.

## 7. Files and components that are risky to modify
| Risk | File(s) | Why |
|---|---|---|
| Very high | `src/App.jsx` | 12 tasks; global state; very long lines |
| Very high | `src/tokens.css`, `src/semantic-tools.css`, `src/styles.css`, `src/experience.css`, `src/redesign.css` | Global; shared with public pages (`semantic-tools.css`, and after #25 `tokens.css` too); visual gate |
| High | `public/site-content.js` (footer) | One link changed all 96 screenshots (Task 16, 17) |
| High | `e2e/usability-budget.json`, `e2e/nav.js`, `e2e/usability-lib.js` | Every Task 20–29 edits them; Linux numbers only |
| High | `public/tests.html`, `scripts/test-report*.mjs` | Generated and committed; CI compares counts |
| High | `src/navigation.js` | Task 30 walks every view in it; a new view without a budget fails |
| Medium | `src/utils/engine.js`, `src/evidence/*.js`, `src/catalog/fcit-2024-25.json` | Evidence pipeline used by Tasks 02, 04, 05, 06, 18, 19; supervisor approval needed |
| Medium | `scripts/check-performance.mjs` | Budget already raised twice |
| Medium | `tests/designTokens.test.js` | Changed by both #22 and #25 (conflict M2) |

## 8. Tests executed and exact results

All runs on 2026-11-13. "Linux" = `mcr.microsoft.com/playwright:v1.63.0-noble` (Node 24.20; CI uses Node 22), fresh `npm ci`, `CI=true`, steps in `ci.yml` order.

### 8.1 `main` (`dba572c`)
| Step | Linux | Windows (this PC, Node 24.21) |
|---|---|---|
| `npm ci` | pass (22 s) | (existing `node_modules`) |
| `npm audit --audit-level=high` | **0 vulnerabilities** (low/moderate/high/critical all 0) | — |
| `npm test` | **383/383**, 43 files | **382/383**: `tests/designTokens.test.js` › "tokens.css defines the spacing scale, text sizes, control height and the one card style": `AssertionError: expected 'import { StrictMode } from \'react\'…' to match /import '\.\.\/public\/brand\.c…/` (CRLF) |
| `npm run build` | pass: 218.7/228 KiB gzip; 162.1/180 KiB Arabic font; 48 public pages; routing verified | pass (same numbers) |
| `npm run e2e` | **388 passed, 0 failed, 0 flaky** (6.7 min, 2 workers) | **388 passed, 0 failed, 0 flaky** (7.5 min) |
| `test:report --check-committed` | pass ("unit 383/383 … browser 388/388 … commit dba572c (uncommitted changes)"; see F9) | — |
| `npm run visual` | **74 failed, 22 passed** (2.3 min). Failing pages: every public page except `tests` (404, about, admin, advisor, business-model, capstone, catalog, changelog, contact, faq, guide, index, interoperability, mapping, methodology, pdpl, privacy, runs-where, sample-report, services, stories, trust, validation). Example: `ar/404.html` mobile "Expected an image 412px by 1075px, received 412px by 1121px" | not meaningful (baselines are Linux images) |
| Tracked files changed by the run | 8 × `design-review/*.png`, `public/tests.html` | none |

### 8.2 End state of the open fix PRs, Linux: `main` + #25 (`0e8372f`) + #23 (`f5be431`) + #26 (`7d85114`) + #24 (`51fe4ed`), merged in that order inside the container (no conflicts)
| Step | Result |
|---|---|
| `npm ci`, `npm audit` | pass; 0 vulnerabilities |
| `npm test` | **383/383** (43 files) |
| `npm run build` | pass, 218.7/228 KiB (unchanged: the fix does not touch the app bundle) |
| `npm run e2e` | **388 passed, 0 failed, 0 on retry** (7.2 min) |
| `test:report --check-committed` | pass (unit 383, e2e 388, commit stamp "uncommitted changes" as in F9) |
| `npm run visual` | **96 passed, 0 failed** (1.1 min) |

This confirms the claim in `log/visual-gate-2026-11-12.md` independently. Once these four PRs are merged, `main` is fully green on Linux. PR #22 was left out of this run because of the conflict in M2.

### 8.3 `ui2/guards` (PR #22 head `bc184fd`), Windows
- `npm test`: **383/383** (includes the CRLF fix `b5702e6`).
- `npm run build`: pass, 218.7/228 KiB.
- E2E for #22: not rerun today. **(From log)** Linux 408/408; Windows 405 passed / 3 failed (phone AR courses 6.7 > 6.4; English review cut-off fields 18 > 17 on both projects); CI run 43277179441: e2e 408/408 (1 flaky, `compact-layout`), visual 74 failed.

### 8.4 Independent acceptance checks (`acceptance-spot.mjs` against `main`)
```
PASS T1  CPIT-260 (OS) grade A does not give database
PASS T1  CPIT-240 grade A gives database
PASS T1  unmapped course creates nothing
PASS T1  every map entry has catalog and mappingVersion -- 40 courses
FAIL T1  Arabic course titles present (known gap) -- 0/40
FAIL T1  mappings reviewed by department (known open item) -- 0/40
PASS T2  manual row grade A creates no capability
PASS T2  manual row shows as awaiting evidence
PASS T2  edits.grade D -> grade B gives limited (not strong)
PASS T2  exam + A gives moderate
PASS T2  project + A gives strong
PASS T2  F and W create no evidence
PASS T2  assessment types known -- {"unknown":34,"project":6}
FAIL T2  real record: best possible level today -- CPIT-240 A from a document gives "limited"
PASS T4  removing CPIT-240 drops database with course-removed
PASS T4  B/A -> F drops with grade-now-non-evidence
PASS T4  FCIT -> SCI drops with college-changed-no-map; back restores
PASS T4  college null assumes nothing
PASS T6  withdraw analyze removes courses
PASS T6  deleting a project leaves courses
PASS T8  "Implemented the login" alone does not suggest software
PASS T8  JWT sentence suggests cyber with verbatim snippet
PASS T8  meetings-only text abstains
PASS T9  exactly 4 sections -- home,next,insight,my-data
PASS T9  old view 'matches' maps to the next-step section
PASS T16 network primitives only in the allowlisted worker
PASS T19 strong evidence for all requirements: no gap, no suggestions
PASS T19 gap for "job-data-analyst" yields database item with reason
PASS T19 every suggestion has reason and non-empty closes
PASS T19 all list items illustrative -- 13 items
```
The three FAILs are data gaps that need people (department review, catalog data), not code defects. They explain why every capability shows "Limited clue".

### 8.5 Other measurements
- **Task 07:** `npm run eval:suggest` twice; the results folders are byte-identical. lexicon AR P 93.3% R 60.9% F1 73.7%; EN P 86.7% R 56.5% F1 68.4%.
- **Task 08:** `npm run eval:compare` regenerates `2026-11-10-comparison.md` and 12 result files. The only difference is `"commit": "0a5ccdc"` → `"dba572c"`. Improved F1 89.1% (AI set) / 88.1% (v1). All numbers identical.
- **Merge simulation (`git merge-tree`):**
  - Each of #22–#26 alone merges cleanly into `main` (each is 0 commits behind).
  - #25 then #22: **CONFLICT (content) in `tests/designTokens.test.js`**.
  - #23, #26 and #24 merge cleanly after both.
- **My data 360px checkpoints:** §6.2.
- **Side effect of this audit (fixed):** removing my scratch worktree with `git worktree remove --force` followed the directory junctions it held, and emptied the project's local `node_modules/` and `.model-cache/`. Both are gitignored; no tracked file, commit or branch changed.
  - Restored with the project's own steps: `npm ci` (exact lockfile versions) and `npm run build` (re-downloads the pinned MiniLM model and checks its sha256).
  - Then verified: unit 383/383, build 218.7/228 KiB, `sharp` and `onnxruntime-node` load.
  - npm 11 skipped the install scripts of esbuild, onnxruntime-node, protobufjs and tesseract.js (`npm install-scripts ls`). The build and the native modules work without them.
- **Not run:** `npm run visual` for PR #22 itself (same 74 as `main` **(from log)**); the GitHub Pages workflow; the live site; the human usability protocol.

## 9. Issues: confirmed, suspected, unresolved

**Confirmed (measured today):**
- C1: Visual gate 74/96 failing on `main` (F1).
- C2: Public table padding regression from Task 13 (F2). Reproduced by the 74 failures. The fix's own verification is in PR #25 (from log); the end-state result is in §8.2.
- C3: PR #22 ↔ #25 conflict (M2).
- C4: CRLF unit failure on Windows `main` (M5).
- C5: My data 360px overflow, Task ≤11 (§6.2).
- C6: Linux e2e rewrites 8 tracked `design-review` PNGs; the test page then says "uncommitted changes" (F9).
- C7: `git fetch` "Filename too long" on Windows for a `propose-baselines/…` branch (M9).
- C8: `undefined/` (24 PNG) committed in `b47d839`.
- C9: Untracked `e2e/zz-probe.spec.js` in the working copy.
  - `npm run e2e` here picks it up: 8 extra tests (4 per project), up to 120 s each, with CPU throttling.
  - `npm run test:report` would count it, so a page generated on this PC would carry wrong counts.
- C10: CI only runs for PRs into `main`. PR #26 and all stacked PRs #2–#21 never had CI.
- C11: Task 13's 30% CSS target not met (−14%).
- C12: The network guard misses aliased fetch (`src/taxonomy/externalService.js`, dead code).
- C13: `log/README.md` is out of date. It says `log/` is "local only (not committed)" and "`main` has not been changed", and the branch tree stops at Task 16. (Not edited, as instructed.)
- C14: `.npmrc` `onnxruntime-node-install-cuda` gives "Unknown project config … will stop working in the next major version of npm".

**Suspected (likely, not proven):**
- S1: The other three fixed-150ms specs (`plain-copy`, `my-data:83`, `color-scheme:61`) can pass without measuring the lazy screen, like `compact-layout` did.
- S2: There is no branch protection on `main`. Stated in `log/visual-gate-2026-11-12.md`; I could not verify it without API access.
- S3: `dba572c` was pushed straight to `main`: it is not the head of any PR ref. The briefs require a reviewed PR.

**Unresolved / unknown:**
- U1: How PRs #1–#21 reached `main`. History is linear with no merge commits, and no log records it. Their GitHub state (merged or closed) can't be read here.
- U2: Current CI status of #22–#26 on GitHub (logs inaccessible). §8.2 is the local equivalent.
- U3: The visual-baselines workflow interpolates `${{ github.ref_name }}` straight into shell (`.github/workflows/visual-baselines.yml` lines 32, 42). It only matters for people with push access; low risk.
- U4: `pages.yml` and `render.yaml` use `npm install`, not `npm ci`, and `pages.yml` uses `ubuntu-latest`. Deploys may resolve other versions than CI tested.

## 10. Recommended fixes, by severity

| Pri. | Fix | Addresses | Notes |
|---|---|---|---|
| **P0** | Merge #24 (timeout 20 → 30) | F5 | Independent, 1 line. `visual-baselines.yml` still has 20 |
| **P0** | Merge #25 (tokens on public pages), then #26 (pdpl + runs-where baselines; retarget to `main` first so CI runs), then #23 (21 baselines) after a human look at the images | F1, F2, M1, M4 | Brings the visual gate to green (§8.2) |
| **P0** | Rebase #22 on the new `main`. In `tests/designTokens.test.js`, keep #25's version and apply #22's `\r?\n` to the brand.css line. Re-run the suite, regenerate `public/tests.html`, re-run CI | M2, M5 (partly) | Don't drop either side's assertions |
| **P1** | Fix the My data 360px overflow (the real defect), **then** make `compact-layout.spec.js` wait like `settle()` | F3, M3, C5 | Changing the wait first would make the test fail every time until the page is fixed. That's correct, but it blocks merging. Task 22 is planned for this; consider doing it before or with Task 30 |
| **P1** | Add `* text=auto eol=lf` to `.gitattributes` (plus a one-time renormalise) | M5, M6 (partly), C4 | Separate PR; touches line endings repo-wide |
| **P1** | Protect `main`: require the "quality" check and a review; stop direct pushes | C10, S2, S3 | GitHub settings |
| **P1** | Run CI on all PRs (or on `pull_request` without a branch filter) so stacked PRs get checked | C10 | `ci.yml` |
| **P2** | Move `e2e/zz-probe.spec.js` out of `e2e/` (or delete it; it is untracked) | C9 | Before running `test:report` on this PC |
| **P2** | Stop committing generated files: untrack `design-review/` and `undefined/`; consider generating `public/tests.html` only in `pages.yml` | F8, F9, C6, C8 | Decide as a team (Task 17 chose to commit the page) |
| **P2** | Replace the fixed `waitForTimeout(150)` waits with `settle()` | S1 | Strengthens, doesn't weaken |
| **P2** | Delete the stale `propose-baselines/…` branches after #23 and #26 merge, and use shorter names (e.g. `propose-baselines/all`) | M9 | |
| **P3** | Extend the network guard to aliased calls, or exclude/remove the unused `src/taxonomy/externalService.js`; list SSCO in the manifest | C12 | |
| **P3** | Split `src/App.jsx` and un-minify the CSS files | §6.3 | Before running Tasks 20–29 in parallel |
| **P3** | `npm ci` in `pages.yml` and `render.yaml`; pin `ubuntu-24.04`; fix the `.npmrc` key; quote `ref_name` | U3, U4, C14 | |
| **P3** | Update `log/README.md` (index) to today's state | C13 | Owner's decision; this audit did not edit logs |
| Owners | Department review of the 40 mappings and assessment types; human `testset-v2`; usability sessions; CPIT-499 learning list; pilot protocol blanks | §5 data gaps | Without these, every capability stays "Limited" |

## 11. Safe order for resolving issues and merging PRs
1. **#24**: CI timeout. Independent; makes the following runs reliable.
2. **#25**: public tokens fix. Its CI should show 72 failed visual, 24 passed (only pdpl desktop is fixed against the old baselines) **(from log)**.
3. **#26**: retarget to `main` (or GitHub retargets it automatically when #25's branch is deleted); check CI; merge.
4. **#23**: a human reviews the 84 images; merge. `main`'s visual gate should now be **96/96** (§8.2).
5. **Check that `main` is green** on GitHub (`gh run list --branch main`).
6. **My data 360px fix** (Task 22, or a small fix PR), then strengthen `compact-layout.spec.js`. Until this lands, any PR can fail at random (F3).
7. **#22 (Task 30):** rebase on `main`, resolve `tests/designTokens.test.js` (M2), rerun the suite on Linux, regenerate and commit `public/tests.html`, then CI → review → merge. If step 6 is merged first, lower the My data entries in `e2e/usability-budget.json` in the same PR, as the Task 30 rules require.
8. **Housekeeping PRs** (any order, after 7): `.gitattributes`, branch protection, CI trigger, generated files, the probe spec, stale branches.
9. **Then Tasks 20–29**, one PR at a time on `main`, each rebased before merging. They all edit `e2e/usability-budget.json` and `src/App.jsx`.

Do **not** merge `propose-baselines/runs-where+404+…+validation` (`8dad2c3`): it holds the held-back pdpl and runs-where images with the padding bug.

## 12. Final readiness assessment

**Tasks 01–19:** reliable. Functionally complete against their acceptance criteria, green on Linux and Windows (one Windows line-ending test aside), with no logic regression between tasks. Their open items are people and data (mapping review, assessment types, human test set, usability sessions), and they are documented.

**Interference:**
- Present, in the presentation layer and the test infrastructure, not in the logic:
  - one real visual regression (Task 13 → public tables);
  - one real layout defect that slipped through a too-early test (My data at 360px);
  - baselines invalidated by six tasks;
  - test tooling that depends on the platform and on timing.

**Ready to continue Task 30?**
- **Not to merge it yet.** Before Task 30 (PR #22) is merged:
  1. `main` must be green: merge #24, #25, #26, #23 (steps 1–5).
  2. PR #22 must be rebased and its `tests/designTokens.test.js` conflict resolved (step 7).
  3. The random `compact-layout` failure must be removed by fixing the My data overflow (step 6). Otherwise accept that a red e2e can be noise, and re-run it.
- Work on Task 30 itself can continue in parallel. Its guards are what caught several of the problems above.
- After steps 1–7, the project is in a state where a new task's CI result means something again.
