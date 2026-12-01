# KAMIN A–Z review: findings (2026-11-17)

**What was reviewed:** local `main` at `3766839` (branch `main`). `origin/main` is `71962cb` (PR #40 merge). Local `main` is **8 commits ahead** of `origin/main` and 0 behind: they are the local integration of Task 38b (PR #41, still open) and Task 40 (not pushed). Nothing was committed, pushed or switched during this review.

**How:** I read `src/` (every folder), `public/`, `scripts/`, `eval/`, `resources/`, `ontology/`, `tests/`, `e2e/`, `.github/workflows/`, `package.json`, the hosting files, `docs/`, every task in `Tasks/` and every file in `log/`. I ran the unit tests, the build, `npm audit` and the e2e suite, and walked every app view of the built app with the synthetic example at 1366×768 (English) and 390×844 (Arabic). I also ran today's transcript parser on **synthetic, made-up** KAU-style rows (no real transcript was used or searched for).

Evidence words used in the table: **Run** = I executed it today and saw the result. **Read** = found by reading the code at the line given. **Log** = taken from `log/`, not re-run today.

## Measured today
| Check | Result |
|---|---|
| `npm test` (vitest) | **478 passed / 1 failed** (479). The failure is `tests/testReport.test.js › counts every unit test file in the repo`: local `main` has Task 38b/40 test files that the committed `public/tests.html` does not count yet. Expected on this local integration; it is fixed when those PRs regenerate the page (known from earlier logs). |
| `npm run build` | Passes. Initial bundle **224.3 KiB gzip of 228** (3.7 KiB headroom). Arabic font 162.1 KiB of 180. Lazy chunks: `transcript` 51.6 KiB gzip, `pdf` 98.3 KiB gzip. |
| `npm audit` | **0 vulnerabilities.** Prints the npm warning `Unknown project config "onnxruntime-node-install-cuda"`. |
| `npm run e2e` (all specs except the untracked `e2e/zz-probe.spec.js`, Windows) | **658 passed, 1 failed, 1 flaky** of 660 (8.0 min); details in "E2E result" at the end. |
| App walk (built app, synthetic example) | 11 views + landing, both sizes; screenshots in `screens/`. Page length in screens (desktop EN / phone AR): landing 5.5 / 6.8, start 1.0 / 1.0, review 2.1 / 2.7, dashboard 1.7 / 2.3, matches 1.8 / 1.9, courses 1.2 / 1.2, compare 2.1 / 2.3, **studio ("Show connections") 4.6 / 5.4**, insight 1.0 / 1.4, my data 2.8 / 3.1, privacy 1.8 / 2.1, audit 1.2 / 1.0. Visible controls: studio 57 / 56, privacy 46 / 45, my data 39 / 38. No sideways scroll on any view; no percentage in any app view; one `h2` per view except studio (2). |
| Parser on KAU-style rows (synthetic) | **0 of 8** single rows read correctly; **0 of 15** rows correct on a simulated two-column page. Details in B1–B4. |

## Findings
Severity: **Blocker** (a real student cannot use the main flow), **High** (wrong result or privacy leak a student will meet), **Medium** (real defect or risk with a workaround), **Low** (cleanup, docs, small risk).

| # | Severity | Area | File:line | What is wrong | How I know | Task |
|---|---|---|---|---|---|---|
| B1 | Blocker | Parser | `src/utils/transcript.js:22`, `:111` | KAU rows are upper case (`CPIT 250 SYSTEM ANALYSIS & DESIGN 3 3 88 B+`). The case-insensitive "reverse" pattern reads `250 SYSTEM` as a second course code, `splitMergedRows` splits the row there, and the row becomes code `SYSTEM-250`, name `ANALYSIS & DESIGN 3`. Same for `ISLS 101 ISLAMIC…` → `ISLAMIC-101`. | Run: 0 of 8 synthetic KAU-style rows correct | 50, 52 |
| B2 | Blocker | Parser | `src/utils/transcript.js:167` | `reconstructPdfLines` groups text by y only. A KAU page has two columns side by side, so a left-column row and a right-column row at the same height become one line, and terms run left column then right column. No column detection, no page/term order. | Run (simulated 2-column lines): 0 of 15 rows correct, rows glued across columns | 51 |
| B3 | Blocker | Parser | `src/utils/transcript.js:20`, `:73` | Roman numerals in titles are taken as the grade: `PROGRAMMING I 3 3 45 F` → grade `I` (incomplete), the real letter goes into the name. Hits most "I/II" courses. | Run | 52 |
| B4 | Blocker | Parser + review | `src/utils/transcript.js:20`; `src/utils/profileQuality.js:9` | `TR`, `IC`, `NF` are not grade tokens: an `IC` row is rejected, a `TR` row is misread. `validGrade` rejects `TR`, `IC`, `NF`, so a transcript with a transfer row can never be approved. | Run (`validGrade('TR') === false`) | 52 |
| H1 | High | Review logic | `src/utils/profileQuality.js:20` | A retaken course (same code twice) is a "duplicate" issue and sets `canApprove: false`. Any student who retook a course cannot approve without deleting a row. | Run (`reviewProfileQuality` with F then B+ → `canApprove false`) | 52 |
| H2 | High | Parser | `src/utils/transcript.js:146` | No term, year or system (quarter/semester); no "EQUIVALENT COURSES" section; 0-credit rows lose their credits (`0 0 NP NP` → hours `null`, name `TRAINING 0 0 NP`); retakes are not linked (dedupe key is code+grade+name). | Run | 52 |
| H3 | High | Data flow | `src/App.jsx:359`; `src/components/CollegePicker.jsx:7` | The college is never read from the transcript. After an upload the college is the stored value (`null` on a first visit), so the student must pick it from a dropdown, and without it no course creates a capability. The dropdown also appears on the dashboard and in My data. | Read + walk | 53, 55 |
| H4 | High | Privacy | `src/App.jsx:356`; `src/utils/dataControl.js:144`; `src/utils/portableProfile.js:84` | The usage log stores the uploaded **file name** ("Local file read: <name>"). Transcript file names often contain the student's name or number. The entry is kept in session storage, in IndexedDB when saving is on, in the encrypted backup, and it survives "withdraw consent" (withdrawal only adds a new log line). | Read | 46 |
| H5 | High | Privacy | `src/App.jsx:445`; `src/utils/dataControl.js` (`deleteItem`) | Saving a project writes its title into the usage log; deleting the project leaves the title there. "Delete" does not delete everything about the item. | Read | 46 |
| H6 | High | Privacy | `src/utils/transcript.js:235` | `extractTranscript` returns the whole extracted `text` (on a KAU transcript: name, student number, nationality, NID) to the app. Nothing stores it today, but nothing stops a later change from logging or exporting it. Rejected lines are shown in "Technical details" and can hold header text. | Read | 53 |
| M1 | Medium | Parser | `src/utils/transcript.js:21` | The forward pattern is case-insensitive and takes 2–10 letters: term headers (`FALL 2023/2024`, `SUMMER 2020/2021`) and footer text become "course-like" lines; in the probe `SUMMER 2021` became a course. KAU subject codes are 2–4 capitals. | Run | 52 |
| M2 | Medium | Parser | `src/utils/transcript.js:284–298` | A scanned PDF (no text layer) silently falls into slow OCR; if OCR finds nothing the student sees the generic "no courses" message, never "this PDF is a scan". | Read | 51 |
| M3 | Medium | Interests | `src/insight.js:9` | Interests are fixed lists only ("controlled lists instead of free text"). There is no box for other interests. The "digital interests" paste box matches 6 topics only, needs its own consent, and is a different purpose. | Read | 56, 64 |
| M4 | Medium | Next steps | `src/catalog/learning-opportunities.json`; `src/path/suggest.js` | 13 items, all `illustrative`. Items say what they teach (`teaches`) but not which pathway or profession they improve, and have no structured `source`. Suggestions work for one chosen field only. | Read | 57 |
| M5 | Medium | Goals | `src/App.jsx` (`blankState.goal`) | A goal is one pathway id. A student cannot save "take this course" or "get this certificate" as a goal, and "not for me" is not remembered. | Read | 58 |
| M6 | Medium | UI | `src/components/LandingExperience.jsx` | Home is 5.5 screens on desktop and 6.8 on the phone: hero, quick tour, how-it-works, trust, FAQ, sample report. The start screen offers a synthetic demo and "Other options". | Run (walk) | 62 |
| M7 | Medium | UI | `src/App.jsx` (app overlay), `src/navigation.js` | The app is a modal over the landing page with 4 sections, 2 tab rows and a reviewer tool in the sidebar. "Show connections" is 4.6 / 5.4 screens with 57 / 56 controls. My data (review, delete, export, withdraw) is a main section, not under Settings. | Run (walk) | 60, 65–67 |
| M8 | Medium | UI / theme | `index.html:7`; `public/brand.css` | No dark theme and no theme toggle (`color-scheme: light`). | Read | 61 |
| M9 | Medium | Performance | `scripts/check-performance.mjs` | 224.3 of 228 KiB initial gzip: 3.7 KiB left. Two UIs side by side will not fit unless the new one is lazy. | Run (build) | 59, 60, 72 |
| M10 | Medium | Security | `vercel.json:27` | Vercel CSP allows `script-src 'unsafe-inline'`; `index.html`, `render.yaml` and `scripts/security-headers.mjs` do not. Three hand-copied CSP strings. | Read | 47 |
| M11 | Medium | CI / deploy | `.github/workflows/pages.yml:13,21`; `render.yaml:5` | Deploys use `npm install` and `ubuntu-latest`; CI uses `npm ci` on `ubuntu-24.04`. A deploy can resolve other versions than the tested lockfile. (Audit 2026-11-13 U4: **still true**.) | Read | 47 |
| M12 | Medium | Outside AI | `resources/eval/eval.mjs:188`, `:208`, `:230`; `resources/eval/results/testset-2026-10-31-gemini-*.json` | A tracked evaluation script calls Gemini (`generativelanguage.googleapis.com`) and OpenAI (`api.openai.com`) with API keys, plus a local Ollama option; a Gemini result is committed. External AI has been out of scope since 2026-11-04, and `docs/EVALUATION_PROTOCOL.md:162` says the harness has no external APIs. `resources/eval/` is an older copy of `eval/project-suggest/`. | Read | 49 |
| M13 | Medium | Outside services | `src/taxonomy/externalService.js:5`; `src/taxonomy/config.js`; `.env.example` | Dead code that can `fetch` a configurable taxonomy endpoint (SSCO). Not imported by the app, but the network guard does not cover it and README still describes the "private endpoint". (Audit C12: **still true**.) | Read | 49 |
| M14 | Medium | Tests | `e2e/color-scheme.spec.js:61`, `e2e/my-data.spec.js:84`, `e2e/plain-copy.spec.js:9` | Fixed `waitForTimeout(150)` before measuring lazy screens; can pass without measuring. (Audit S1: **still true**.) | Read | 48 |
| M15 | Medium | Tests | `e2e/zz-probe.spec.js` (untracked) | `npm run e2e` picks it up (4 CPU-throttled tests per project, 120 s each) and `test:report` would count it. (Audit C9: **still true**.) | Read | 48 |
| M16 | Medium | Repo | `undefined/` (26 files), `design-review/` (8 PNG) | Stray screenshots committed; `design-review/` PNGs are rewritten by every e2e run. (Audit C6, C8: **still true**.) | Run (`git ls-files`) | 48 |
| M17 | Medium | Repo | `.gitattributes` | LF is pinned only for eval JSON; Windows checkouts are CRLF (`core.autocrlf=true`), so local and CI can disagree. (Audit M5: **still true**.) | Read | 48 |
| M18 | Medium | Tests | — | No test reads a KAU-format transcript; the parser tests use mixed-case rows, which is why B1–B4 never showed. No guard test that parser output and storage hold no name, student number or NID. | Read (`tests/`) | 50, 53 |
| M19 | Medium | Evidence | `src/evidence/levels.js:16–31` | `TR` (transfer) and `P` (pass, no grade) give **no** evidence today (they fall through to `none`); the brief says TR counts as completed with lower evidence and P as passed. Changing this is an evidence rule. | Run (`gradeCap('TR') === 'none'`) | 54 (supervisor) |
| M20 | Medium | Tests | `e2e/history.spec.js:93` | Reads `?app=` once instead of polling; failed on the phone project and passed only on retry on desktop in today's run. | Run (e2e) | 48 |
| L1 | Low | Tests | `playwright.config.js:7` | `retries: 1` lets a flaky test pass CI silently. (Audit §6.3: **still true**.) | Read | 48 |
| L2 | Low | Tooling | `.npmrc` | Unknown npm key warning on every npm command. (Audit C14: **still true**.) | Run | 47 |
| L3 | Low | CI | `.github/workflows/visual-baselines.yml:19` | Timeout still 20 min (CI is 30). `${{ github.ref_name }}` used in shell (audit U3: **still true**). | Read | 47 |
| L4 | Low | Docs | `log/README.md` | Says `log/` is local only and `main` unchanged; `log/` has 40 tracked files and `main` has 20+ merges. (Audit C13: **still true**.) | Read | 72 |
| L5 | Low | Docs | `README.md` ("Occupational taxonomy boundary"), `docs/OCCUPATION_TAXONOMY_BOUNDARY.md` | Describe an external taxonomy endpoint that is out of scope. | Read | 49 |
| L6 | Low | RTL | public page `runs-where` (phone, Arabic) | First-column words break mid-word. Open since `log/merge-sequence-2026-11-13.md`. **Not measured today** (visual suite not run). | Log | 71 |
| L7 | Low | Error handling | `src/App.jsx:373`, `:435` | `console.error(err)` on upload and export errors; harmless today, but an error object from pdf.js can carry document text. | Read | 46 |
| L8 | Low | UI | `screens/review-phone-ar.png` | The sticky approve bar covers the "Why?" line above it on a 390px phone. | Run (screenshot) | 62 (replaced) |
| L9 | Low | Git | local `main` | 8 local integration commits not on `origin/main`. New tasks must branch from `origin/main`, not local `main`. | Run | README |

## Older open items, rechecked today
| Item (source) | Still true? |
|---|---|
| Visual gate red on `main` (audit F1/M1) | Fixed per log (PRs #23, #25, #26 merged 2026-11-13). Visual suite **not run** today. |
| PR #22 ↔ #25 conflict (M2) | Gone: both merged. |
| My data wider than 360px (C5) | Fixed (PR #27). Walk at 390px: no sideways scroll on any view. |
| CI timeout 20 min (F5) | Fixed in `ci.yml` (30). Still 20 in `visual-baselines.yml` (L3). |
| `npm install` in deploys (U4) | Still true (M11). |
| `undefined/`, `design-review/` committed (C6, C8) | Still true (M16). |
| `zz-probe.spec.js` (C9) | Still true (M15). |
| Network guard misses aliased fetch (C12) | Still true (M13). |
| `.npmrc` warning (C14) | Still true (L2). |
| `log/README.md` out of date (C13) | Still true (L4). |
| Fixed 150 ms waits (S1) | Still true (M14). |
| `retries: 1` (§6.3) | Still true (L1). |
| CRLF (M5) | Still true (M17). |
| Every capability shows "Limited" (Task 29 reason: unreviewed course links) | Still true: dashboard shows "Limited clue" on all 5 capabilities (`screens/dashboard-desktop-en.png`). Fix is people work: Tasks 31 → 32. |
| Tasks 20–30 | All merged (PRs #22, #29–#37, #39). The rebuild replaces their screens; their guard ideas carry over (see README). |
| Tasks 31–37 | Not started (no branch). Still apply; see README for where each fits. |
| Task 38a | Merged (PR #40). |
| Task 38b | PR #41 open; locally integrated. |
| Task 40 | Local branch `ai/regression-guard` only, locally integrated; no PR yet. |
| Tasks 39, 41–44 | Not started. 39/41/43 wait for the human test set; 42 any time; 44 must move its events to the new feed (Task 65). |

## Amjd's requests → tasks
Checked against Amjd's original message (2026-11-17 16:01 UTC). His own observations first, then the wider requests.

| Amjd's observation (his words, shortened) | Task(s) |
|---|---|
| Complicated interface | 59–70 (rebuild), 45 (nothing lost) |
| No dark/light mode option | 61 |
| "How it works" eats a big part of the home screen | 62 (Home = one sentence + Start), 68 (moved to Help) |
| The example also takes a big part | 62 |
| College (كليتك) should be auto-detected from the transcript; no dropdown | 53, 55 |
| No tutorial for every option, e.g. "try live example" | 62, 68 |
| Building the capability profile is too complicated, too much explanation | 62–66 (4 steps, details behind "Why?") |
| No need for the demo | 62 (demo only at `?start=sample` for tests/reviewers) |
| Page after the transcript should only ask for projects | 63 |
| Page after projects should ask about other interests | 64 (+ 56 free text) |
| Next step should suggest courses and certifications, the skills they support and the path/profession they improve | 57, 65 |
| Interests & goal: decide next goals (take this course, get this certificate), simpler, no re-adding the transcript | 58, 65, 66 |
| My data should be in the user's settings, not on the home screen | 67 |
| Top bar only: profile, start, language, dark/light; support and how it works go lower on the page | 60, 68 |
| Read the transcript correctly with no mistakes | 50–53 |
| Write other interests in a text box, not only quick suggestions | 56, 64 |

| Request | Task(s) |
|---|---|
| Read any KAU English transcript (any college/major) with no mistakes; two columns, any pages, terms, quarter/semester, all letter codes, TR, retakes, equivalent courses | 50, 51, 52 |
| Read only college, major, degree, status (study mode); never name, student number, nationality, NID | 53 (+ guard tests) |
| Scanned PDF: say so clearly | 51 |
| Remove the college dropdown everywhere; college from the transcript; unrecognised → short note + one-tap fix | 53, 55 |
| Courses not in the map still shown, marked "not in course map" | 52, 62 |
| Free-text interests (goal, never evidence; removable chips) | 56, 64 |
| Next steps: courses and certifications with skills supported, path improved, why (gap) | 57, 65 |
| Save next goals ("Take this course", "Get this certificate"), My plan; edit interests/goals later without re-upload | 58, 65, 66 |
| New interface from scratch, same look; TikTok/X usability patterns; top bar with logo, Start/Continue, Profile, AR/EN, theme | 59, 60, 61 |
| Light/dark toggle, follows system, remembered, contrast checked | 61, 71 |
| Home = one sentence + Start; no how-it-works, examples, demo, live example, tutorial | 62 |
| 4-step flow: upload → projects → interests → next steps → My plan | 62–66 |
| My data into Settings (from Profile) | 67 |
| Support, how it works, about, privacy policy, contact in footer / Help | 68 |
| Build next to the old UI, flip default, delete old UI; never break the app | 59, 69, 70 |
| Keep every safeguard (consent word for word, sources behind Details, "clue, not guarantee", no percentages) | every UI task (acceptance criteria) + 45 (inventory tests) |
| No outside AI services left | 49 |

## E2E result
Run on Windows, 2 workers, `retries: 1`, all 45 spec files except the untracked `e2e/zz-probe.spec.js`, against the build of `3766839`: **658 passed, 1 failed, 1 flaky** (8.0 min). Both the failure (mobile) and the flaky pass (desktop) are the same test, `e2e/history.spec.js:89` "start=profile and view=knowledge are used once and removed from the URL": line 93 reads the address once (`expect(appParam(page)).toBe('insight')`, received `null`) right after the consent box appears, before the app has written `?app=insight`. A timing race in the test (it should poll, like the next test does with `expect.poll`); see M20. The visual suite (`npm run visual`) was **not run**.
