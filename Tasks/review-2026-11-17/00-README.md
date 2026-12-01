# KAMIN review 2026-11-17: tasks 45–73 and how to run them

Written 2026-11-17 for Claude Code, after an A–Z review of the whole repository. Same format as `Tasks/ui/`. Every number here was measured on 2026-11-17 or is marked "not measured".

- **Starting point:** branch `main`, commit `3766839`. GitHub's `main` (`origin/main`) is `71962cb`. Local `main` is **8 commits ahead** of GitHub (the local integration of Task 38b, PR #41, and Task 40, not pushed) and 0 behind.
- **What I found:** `REVIEW-FINDINGS.md` (one row per problem, with file, line, evidence and task). Screenshots of today's app: `screens/` (11 views + home, desktop English 1366×768 and phone Arabic 390×844).
- **Measured today:** unit tests 478 passed / 1 failed (an expected count check on this local integration); build passes, initial bundle 224.3 of 228 KiB; `npm audit` 0 vulnerabilities; e2e 658 passed / 1 failed / 1 flaky (one timing-sensitive test, fixed in Task 48); the transcript reader got **0 of 8** KAU-style rows right (synthetic rows).

## The five most serious problems
1. **The transcript reader cannot read a KAU transcript** (Blocker). Upper-case titles turn into course codes (`CPIT 250 SYSTEM…` → `SYSTEM-250`), Roman numerals become grades (`PROGRAMMING I … F` → grade `I`), two columns are glued together, and TR/IC/NF rows are lost. Tasks 50–52.
2. **A retake or a transfer row blocks approval** (High). A repeated course code is a "duplicate" and `TR`, `IC`, `NF` are "invalid grades", so the Approve button never enables. Task 52.
3. **The college is never read from the transcript** (High); the student must pick it from a dropdown, and without it no capability appears. Tasks 53, 55.
4. **The usage log keeps the uploaded file name and project titles** (High privacy). File names often contain the student's name or number; the lines stay in session storage, on the device and in backups, even after withdrawing consent. Task 46.
5. **Code that calls Gemini and OpenAI is still in the repository** (`resources/eval/eval.mjs`), against the 2026-11-04 decision, and a dead module can fetch an outside taxonomy endpoint. Task 49.

## Folders (run in folder order)
| Folder | Aspect | Tasks |
|---|---|---|
| `01-foundation/` | Safety net before anything moves: feature inventory, role-based tests, baseline numbers, privacy and repository fixes outside the parser and the UI | 45–49 |
| `02-transcript-parser/` | Read any KAU English transcript exactly, tests first | 50–54 |
| `03-data-and-logic/` | College from the transcript, free-text interests, next-step items, goals and plan | 55–58 |
| `04-interface-rebuild/` | New interface next to the old one, behind `?ui=next` | 59–66 |
| `05-settings-and-privacy/` | Settings (My data), Help and footer, then the switch of the default | 67–69 |
| `06-tests-and-cleanup/` | Delete the old UI, accessibility and visual guards, docs, final measurement | 70–73 |

**Changes to the suggested folder plan, and why:**
- The **evidence rule for TR and P** is its own task (54) because it needs supervisor approval; reading those rows (52) does not, so the parser is never blocked by the approval.
- **College auto-detect is split:** reading and mapping the college text belongs to the parser (53), using it in the app and removing the dropdown is data and logic (55), as suggested.
- **The interface rebuild starts with a shared state hook (59).** All profile logic lives inside `src/App.jsx` today; without moving it into one hook, the new interface would copy the approve, recompute and delete code.
- **The default flip is in `05` (69)**, after Settings and Help exist, so the new UI is complete when it becomes the default; the old UI is deleted one task later (70).

## All tasks
| # | Task | Folder | Depends on | Main files touched | Supervisor approval |
|---|---|---|---|---|---|
| 45 | Feature inventory and role-based e2e safety net | 01 | PR #41 and Task 40 merged | `docs/FEATURE_INVENTORY.md`, `e2e/keep-features.spec.js`, `e2e/roles.js`, `docs/usability/before-rebuild.json` | No |
| 46 | No file names or titles in the usage log; delete really deletes | 01 | 45 | `src/App.jsx`, `src/utils/auditPrivacy.js`, `src/utils/dataControl.js`, `src/utils/portableProfile.js` | No |
| 47 | CI, deploy and CSP consistency | 01 | 46 | `.github/workflows/*.yml`, `render.yaml`, `vercel.json`, `.npmrc`, `scripts/prepare-hosting.mjs` | No |
| 48 | Clean repository, steady tests | 01 | 47 | `.gitignore`, `.gitattributes`, `playwright.config.js`, 5 e2e specs, `scripts/test-report*.mjs` | No |
| 49 | Remove outside AI and service leftovers | 01 | 48 | `resources/eval/` (deleted), `src/taxonomy/externalService.js`, `config.js` (deleted), `tests/networkGuard.test.js`, README | No |
| 50 | Synthetic KAU transcripts and expected rows (tests first) | 02 | 49 | `scripts/make-transcript-fixtures.mjs`, `tests/fixtures/transcripts/*`, `tests/transcriptKau.test.js` | No |
| 51 | Position-aware PDF reading, two columns, scanned PDFs | 02 | 50 | `src/transcript/layout.js`, `src/utils/transcript.js`, `StartScreen.jsx`, `App.jsx` (upload) | No |
| 52 | KAU rows, terms, letter codes, transfers, retakes | 02 | 51 | `src/transcript/kau.js`, `src/utils/transcript.js`, `grades.js`, `profileQuality.js`, `CourseReview.jsx` | No |
| 53 | Student information, college lookup, privacy guard | 02 | 52 | `src/transcript/studentInfo.js`, `src/catalog/colleges.js`, `src/utils/transcript.js`, `tests/transcriptPrivacy.test.js` | No |
| 54 | Evidence rules for TR and P | 02 | 52 | `src/evidence/levels.js`, `src/content/levelReasons.js` | **Yes** (evidence rule); do not merge before approval; 55+ do not wait for it |
| 55 | College from the transcript; no dropdown anywhere | 03 | 53 | `App.jsx`, `CourseReview.jsx`, `Dashboard.jsx`, `MyData.jsx`, `CollegePicker.jsx`→`CollegeFix.jsx`, `dataControl.js` | No |
| 56 | Free-text interests model | 03 | 55 | `src/interests/freeText.js`, `src/insight.js`, `dataControl.js`, `portableProfile.js` | No (only if consent wording, evidence or ontology would change) |
| 57 | Next-step items and the gap feed | 03 | 56 | `src/catalog/learning-opportunities.json` (+ schema), `src/path/nextSteps.js`, `src/path/suggest.js` | No |
| 58 | Goals and My plan model | 03 | 57 | `src/plan/plan.js`, `App.jsx` (state), `dataControl.js`, `portableProfile.js` | No |
| 59 | Shared profile state hook | 04 | 58 | `src/state/useKaminProfile.js`, `src/state/profileState.js`, `App.jsx` | No |
| 60 | New shell: switch, top bar, tabs, sheet | 04 | 59 | `src/ui2/*` (new), `src/main.jsx`, `src/utils/useAppHistory.js` | No |
| 61 | Light and dark theme | 04 | 60 | `src/ui2/theme.css`, `ThemeToggle.jsx`, `src/main.jsx`, `index.html` (meta) | No |
| 62 | Home and step 1: upload, confirm, fix | 04 | 61 | `src/ui2/screens/Home.jsx`, `Upload.jsx`, `ResultCard.jsx`, `CourseReview.jsx` (export rows) | No (wording word for word) |
| 63 | Step 2: projects | 04 | 62 | `src/ui2/screens/Projects.jsx`, `ProjectCard.jsx` | No |
| 64 | Step 3: interests chips and free text | 04 | 63 | `src/ui2/screens/Interests.jsx`, `FreeInterestCard.jsx` | No (consent word for word) |
| 65 | Step 4: next-steps feed and My plan | 04 | 64 | `src/ui2/screens/NextSteps.jsx`, `Plan.jsx`, `StepCard.jsx`, `GoalPicker.jsx` | No |
| 66 | Profile: capabilities and editing | 04 | 65 | `src/ui2/screens/Profile.jsx`, `CapabilityRow.jsx` | No |
| 67 | Settings: my data | 05 | 66 | `src/ui2/screens/Settings.jsx`, `SettingsRow.jsx` | No (wording word for word) |
| 68 | Help page and footer | 05 | 67 | `src/ui2/screens/Help.jsx`, `src/ui2/Footer.jsx` | No |
| 69 | New interface becomes the default | 05 | 68 | `src/main.jsx`, `useAppHistory.js`, `e2e/usability-budget.json`, e2e fixture | No |
| 70 | Delete the old interface | 06 | 69 (+ one week in use) | old components and CSS (deleted), `src/App.jsx`, `scripts/check-performance.mjs` | No |
| 71 | Accessibility, Arabic layout, visual baselines | 06 | 70 | `e2e/a11y-all-views.spec.js`, `e2e/visual.spec.js`, baselines, runs-where CSS | No |
| 72 | Docs, budgets, log index | 06 | 71 | `README.md`, `docs/*.md`, `log/README.md`, docs test | No |
| 73 | Final measurement and session kit | 06 | 72 | `scripts/measure-rebuild.mjs`, `docs/REBUILD_REPORT.md`, `docs/usability/session-kit/*` | Measurement no; **real sessions yes** |

## One global run order (old and new tasks together)
Never two tasks at once. Each line starts only after the previous PR is merged.

0. **Before Task 45:** merge PR #41 (Task 38b). Open the PR for Task 40 (branch `ai/regression-guard`) and merge it. Then `git switch main` and `git pull`. If git says your `main` and `origin/main` "have diverged", the 8 local integration commits are now on GitHub through those PRs; check with `git log origin/main..main` and, only if every listed commit is part of PR #41 or Task 40, run `git reset --hard origin/main`. If you are not sure, ask Claude to check it with you.
1. **45 → 46 → 47 → 48 → 49** (foundation).
2. **31** (Amjd: department review kit). Tooling only; start it early because the department needs time to answer.
3. **42** (Nazeh: measure the MiniLM pathway search). Independent; any time from here on.
4. **50 → 51 → 52 → 53.** Then **54**: open its PR, mark it "Needs supervisor approval", and **continue with 55 without waiting**; merge 54 when the approval arrives (rebase it first).
5. **55** (college from the transcript).
6. **37** (Science and Medicine: prepare only). After 55, because both touch `src/catalog/colleges.js`.
7. **56 → 57.**
8. **36** (review the learning-path list). After 57, because 57 extends that list and its schema.
9. **58.**
10. **33 → 34** (ontology catch-up and competency questions; 33 needs approval). Before the rebuild, while no UI file is moving.
11. **59 → 60 → 61 → 62 → 63 → 64 → 65 → 66 → 67 → 68 → 69.**
12. **70** (delete the old UI), at least one week after 69 is live.
13. **44** (pilot accept/reject counts; approval), wired to the new feed buttons ("Take this course", "Not for me") instead of the old Matches list. Then **43** if Task 39 is done (it touches the project step).
14. **71 → 72 → 73.**

**Whenever the people's part is ready** (insert between two tasks above, one at a time):
- **32 → 35** when the department's answers come back (both need approval). Run them after 55 (they share `recompute.js` and `levelReasons.js` with 54/55).
- **39 → 41 → 43** when the human test set (Task 38) is frozen. 41 may run earlier on the dev set only.

### Older tasks: what still applies and what the rebuild replaces
| Tasks | Status today | In this plan |
|---|---|---|
| 01–19 | Merged | Their rules stay (course map, evidence levels, "clue" wording, recompute, delete/withdraw, local engine, click budget, network guards, trial mode). 09–14 (old navigation, start, dashboard, plain copy, landing) and 19's screens are **replaced** by 60–66; nothing to re-run. |
| 20–30 | All merged (PRs #22, #29–#37, #39) | **Skip; the rebuild replaces their screens:** 21, 22 → 62; 23, 24 → 65; 26 → 60; 27 → 67; 28 → wording of the new screens; 29 → reasons sheet in 66. **Their guards still apply** and are carried into the new UI: 20 (Back, refresh, `?app=` links) → 60/69; 25 (one message at a time) → 60; 30 (page length, 360px, axe on every view) → 69/71. |
| 31–37 | Not started | All still apply; placed in the order above. 36 now reviews the extended list from 57. 37 uses the college lookup from 53. |
| 38a | Merged (PR #40) | Done. |
| 38b | PR #41 open | Merge before 45. |
| 40 | Local only | Open the PR and merge before 45. |
| 39, 41–44 | Not started | Still apply; 44 moves its events to the new feed (65). |

## What stays for people (and why)
Amjd asked that the code side does everything it can. Every task here prepares scripts, templates, checks and fixtures. Only these wait for people, because the supervisor requires it:
- **Consent wording**: no task changes a consent sentence; if one ever must, the PR says "Needs supervisor approval".
- **Evidence and trust rules**: Task 54 (TR and P); older 32, 35, 41, 43.
- **Ontology changes**: older 33 (and 34 if it adds a predicate). Tasks 56 and 58 deliberately write nothing to the ontology.
- **Real student sessions**: Task 73 prepares the kit; sessions run only after approval (older 44 also).
Decisions I made myself under the existing rules (change any of them with a reason in the PR): what to keep, move or drop in the rebuild (Task 45 list); three tabs (Home, My plan, Profile); `?ui=next` as the switch; the free-text sentence "Your words guide your suggestions; they are never counted as evidence"; university-course items only from the FCIT catalogue already in the repo, everything else stays "illustrative"; scanned PDFs get a clear message first and OCR only on request; the digital-interests paste box moves under Profile → More.

## How to run a task with Claude Code (beginner steps)
1. **Open the project.** Start VS Code → File → Open Folder → choose the `KAMIN` folder.
2. **Check the previous task is finished.** On GitHub (AmjdFouad/KAMIN → Pull requests) the previous task's PR must be **Merged**.
3. **Update main.** In VS Code: Terminal → New Terminal, then type:
   ```bash
   git switch main
   ```
   ```bash
   git pull
   ```
4. **Open Claude Code** (the Claude icon in VS Code's side bar, or type `claude` in the terminal).
5. **Paste this prompt**, changing `NN` and the file path to the task you are running:
   ```
   Read Tasks/review-2026-11-17/00-README.md and Tasks/review-2026-11-17/<folder>/<NN-file-name>.md.
   Do Task NN exactly as written, and nothing from any other task.
   1. Make sure main is up to date (git switch main, git pull), then create the branch named in the
      task's title line from main.
   2. Run npm test before changing anything and tell me the result.
   3. Do every item under "Required" and add the tests the task asks for.
   4. Run npm test, npm run build and npm run e2e. All must pass; never skip or delete a test.
   5. Write log/task-NN.md like the other log files and add a row to log/README.md.
   6. Commit, push the branch, and open a pull request into main with the acceptance criteria
      as a checklist.
   Stop and ask me before anything that needs supervisor approval. Never merge the pull request yourself.
   Reply to me in Arabic.
   ```
6. **Review.** Read Claude's summary, open the PR on GitHub → "Files changed", and do the task's "How to verify by hand". Wait until the GitHub check ("Kamin Quality Gate") is green.
7. **Merge.** On the PR page: "Merge pull request" → "Confirm merge" → "Delete branch".
8. **Pull main again** (step 3), then start the next task. **Each task on a fresh branch from the updated main; never two tasks at once.**

**Note on language:** Amjd sometimes writes to Claude in English, but the team prefers replies in Arabic, so the prompt ends with "Reply to me in Arabic" (keep it).

### When a test fails
- **On your computer:** tell Claude: "npm test (or npm run e2e) fails: <paste the failing test name and message>. Find the cause in this task's change and fix it. Do not skip, weaken or delete the test." If the failure is in a part this task does not touch, ask Claude to stop and explain before changing anything.
- **On GitHub (red check):** open the check → "Details", copy the failing test's name and error, paste it to Claude with the same sentence.
- **Only on Windows, green on GitHub:** say so to Claude; some layout tests measure differently on Windows (see `log/task-30.md`). Task 48 removes most of these differences.

### When a merge conflict appears
GitHub says "This branch has conflicts". In VS Code:
```bash
git switch <the task branch>
```
```bash
git fetch origin
```
```bash
git merge origin/main
```
Then tell Claude: "Resolve the merge conflicts, keep both sides' changes, run npm test, npm run build and npm run e2e, then commit and push." Read the result before merging the PR.

### How to undo a task
- **Before it is merged:** close the PR on GitHub. Nothing reaches `main`.
- **After it is merged:** on GitHub open the merged PR → "Revert" → this creates a new PR → wait for the green check → merge it → `git pull`. Each `log/task-NN.md` says what else must be reverted with it.
- **Never** force-push `main` and never delete `main`'s history.

---

# مراجعة كامن 2026-11-17: المهام 45–73 وطريقة تشغيلها

كُتبت في 2026-11-17 لـ Claude Code بعد مراجعة كاملة للمستودع من الألف إلى الياء، بنفس شكل مجلد `Tasks/ui/`. كل رقم هنا قِيس في 2026-11-17، أو كُتب بجانبه «لم يُقَس».

- **نقطة البداية:** الفرع `main`، الكومِت `3766839`. نسخة GitHub من `main` هي `71962cb`. نسختك المحلية من `main` **متقدمة بـ 8 كومِتات** على GitHub (دمج محلي للمهمة 38b في PR رقم 41، وللمهمة 40، ولم تُرفع) ولا ينقصها شيء منه.
- **ما وجدته:** ملف `REVIEW-FINDINGS.md` (سطر لكل مشكلة مع الملف والسطر والدليل ورقم المهمة). صور التطبيق اليوم في `screens/` (11 شاشة + الصفحة الرئيسية، حاسوب بالإنجليزية 1366×768 وجوال بالعربية 390×844).
- **ما قِيس اليوم:** اختبارات الوحدة 478 ناجحة و1 فاشل (فحص عدد متوقع في هذا الدمج المحلي)؛ البناء ناجح وحجم الحزمة الأولى 224.3 من 228 كيلوبايت؛ `npm audit` بلا ثغرات؛ اختبارات المتصفح 658 ناجحة و1 فاشل و1 متذبذب (اختبار حساس للتوقيت، تُصلحه المهمة 48)؛ قارئ كشف الدرجات قرأ **0 من 8** أسطر بصيغة جامعة الملك عبدالعزيز بشكل صحيح (أسطر وهمية).

## أخطر خمس مشكلات
1. **قارئ الكشف لا يقرأ كشف جامعة الملك عبدالعزيز** (مانع). أسماء المقررات المكتوبة بحروف كبيرة تتحول إلى رموز مقررات (`CPIT 250 SYSTEM…` يصبح `SYSTEM-250`)، والأرقام الرومانية تصبح درجات (`PROGRAMMING I … F` يصبح الدرجة `I`)، والعمودان يلتصقان، وتضيع أسطر TR وIC وNF. المهام 50–52.
2. **إعادة المقرر أو مقرر المعادلة تمنع الاعتماد** (عالٍ). تكرار رمز المقرر يُعدّ «تكرارًا» و`TR` و`IC` و`NF` تُعدّ «درجات غير صالحة»، فلا يتفعّل زر الاعتماد أبدًا. المهمة 52.
3. **الكلية لا تُقرأ من الكشف أبدًا** (عالٍ)؛ على الطالب اختيارها من قائمة منسدلة، وبدونها لا تظهر أي قدرة. المهمتان 53 و55.
4. **سجل الاستخدام يحفظ اسم الملف المرفوع وعناوين المشاريع** (خصوصية، عالٍ). أسماء الملفات كثيرًا ما تحتوي اسم الطالب أو رقمه، وتبقى في تخزين الجلسة وعلى الجهاز وفي النسخ الاحتياطية حتى بعد سحب الموافقة. المهمة 46.
5. **ما زال في المستودع كود يتصل بـ Gemini وOpenAI** (`resources/eval/eval.mjs`) خلافًا لقرار 2026-11-04، ووحدة مهملة يمكنها جلب بيانات من خدمة تصنيف خارجية. المهمة 49.

## المجلدات (تُنفَّذ بترتيبها)
| المجلد | الجانب | المهام |
|---|---|---|
| `01-foundation/` | شبكة أمان قبل أي تغيير: قائمة الميزات، اختبارات بالأدوار والتسميات، أرقام الأساس، إصلاحات الخصوصية والمستودع خارج القارئ والواجهة | 45–49 |
| `02-transcript-parser/` | قراءة أي كشف إنجليزي من الجامعة بدقة، والاختبارات أولًا | 50–54 |
| `03-data-and-logic/` | الكلية من الكشف، الاهتمامات بالنص الحر، عناصر الخطوة التالية، الأهداف والخطة | 55–58 |
| `04-interface-rebuild/` | الواجهة الجديدة بجانب القديمة خلف `?ui=next` | 59–66 |
| `05-settings-and-privacy/` | الإعدادات (بياناتي)، صفحة المساعدة والتذييل، ثم جعل الجديدة هي الافتراضية | 67–69 |
| `06-tests-and-cleanup/` | حذف الواجهة القديمة، إمكانية الوصول والحماية البصرية، التوثيق، القياس النهائي | 70–73 |

**ما غيّرته في الخطة المقترحة ولماذا:**
- **قاعدة الدليل لـ TR وP** مهمة مستقلة (54) لأنها تحتاج موافقة الدكتور، أما قراءة هذه الأسطر (52) فلا تحتاجها، فلا يتوقف القارئ بانتظار الموافقة.
- **اكتشاف الكلية مقسوم:** قراءة نص الكلية وربطه بمعرّفها جزء من القارئ (53)، واستخدامه في التطبيق وحذف القائمة المنسدلة من البيانات والمنطق (55) كما اقتُرح.
- **إعادة بناء الواجهة تبدأ بخطّاف حالة مشترك (59)**، لأن كل منطق الملف موجود اليوم داخل `src/App.jsx`؛ وبدون نقله إلى مكان واحد ستنسخ الواجهة الجديدة كود الاعتماد وإعادة الحساب والحذف.
- **تحويل الافتراضي في المجلد 05 (69)** بعد وجود الإعدادات والمساعدة، فتكون الواجهة الجديدة كاملة حين تصبح الافتراضية، وتُحذف القديمة بعدها بمهمة (70).

## كل المهام
| # | المهمة | المجلد | تعتمد على | أهم الملفات | موافقة الدكتور |
|---|---|---|---|---|---|
| 45 | قائمة الميزات وشبكة اختبارات بالأدوار | 01 | دمج PR 41 والمهمة 40 | `docs/FEATURE_INVENTORY.md`، `e2e/keep-features.spec.js`، `e2e/roles.js` | لا |
| 46 | لا أسماء ملفات ولا عناوين في سجل الاستخدام، والحذف يحذف فعلًا | 01 | 45 | `src/App.jsx`، `auditPrivacy.js`، `dataControl.js`، `portableProfile.js` | لا |
| 47 | توحيد CI والنشر وسياسة CSP | 01 | 46 | ملفات `.github/workflows`، `render.yaml`، `vercel.json`، `.npmrc` | لا |
| 48 | مستودع نظيف واختبارات ثابتة | 01 | 47 | `.gitignore`، `.gitattributes`، `playwright.config.js`، 5 ملفات اختبار متصفح | لا |
| 49 | إزالة بقايا الذكاء الاصطناعي والخدمات الخارجية | 01 | 48 | حذف `resources/eval/` و`src/taxonomy/externalService.js`، `networkGuard.test.js` | لا |
| 50 | كشوف وهمية بصيغة الجامعة وأسطرها المتوقعة (الاختبارات أولًا) | 02 | 49 | `scripts/make-transcript-fixtures.mjs`، `tests/fixtures/transcripts/*` | لا |
| 51 | قراءة PDF حسب الموضع، عمودان، والملفات الممسوحة ضوئيًا | 02 | 50 | `src/transcript/layout.js`، `transcript.js`، `StartScreen.jsx` | لا |
| 52 | أسطر الجامعة والفصول ورموز الدرجات والمعادلة والإعادة | 02 | 51 | `src/transcript/kau.js`، `grades.js`، `profileQuality.js`، `CourseReview.jsx` | لا |
| 53 | معلومات الطالب، ربط الكلية، اختبار حماية الخصوصية | 02 | 52 | `studentInfo.js`، `colleges.js`، `transcriptPrivacy.test.js` | لا |
| 54 | قواعد الدليل لـ TR وP | 02 | 52 | `src/evidence/levels.js`، `levelReasons.js` | **نعم** (قاعدة دليل)؛ لا تُدمج قبل الموافقة؛ 55 وما بعدها لا تنتظرها |
| 55 | الكلية من الكشف وحذف القائمة المنسدلة | 03 | 53 | `App.jsx`، `CourseReview.jsx`، `Dashboard.jsx`، `MyData.jsx`، `CollegeFix.jsx` | لا |
| 56 | نموذج الاهتمامات بالنص الحر | 03 | 55 | `src/interests/freeText.js`، `insight.js`، `dataControl.js` | لا (إلا إذا تغيرت صيغة موافقة أو دليل أو أنطولوجيا) |
| 57 | عناصر الخطوة التالية من الفجوة | 03 | 56 | `learning-opportunities.json` ومخططه، `src/path/nextSteps.js` | لا |
| 58 | نموذج الأهداف و«خطتي» | 03 | 57 | `src/plan/plan.js`، `App.jsx`، `dataControl.js` | لا |
| 59 | خطّاف حالة مشترك | 04 | 58 | `src/state/useKaminProfile.js`، `profileState.js`، `App.jsx` | لا |
| 60 | الإطار الجديد: المفتاح، الشريط العلوي، التبويبات، اللوحة السفلية | 04 | 59 | `src/ui2/*`، `src/main.jsx` | لا |
| 61 | الوضع الفاتح والداكن | 04 | 60 | `src/ui2/theme.css`، `ThemeToggle.jsx` | لا |
| 62 | الرئيسية والخطوة 1: الرفع والتأكيد والتصحيح | 04 | 61 | `Home.jsx`، `Upload.jsx`، `ResultCard.jsx` | لا (النصوص حرفيًا) |
| 63 | الخطوة 2: المشاريع | 04 | 62 | `Projects.jsx`، `ProjectCard.jsx` | لا |
| 64 | الخطوة 3: الاهتمامات (شرائح ونص حر) | 04 | 63 | `Interests.jsx`، `FreeInterestCard.jsx` | لا (الموافقة حرفيًا) |
| 65 | الخطوة 4: بطاقات الخطوات التالية و«خطتي» | 04 | 64 | `NextSteps.jsx`، `Plan.jsx`، `StepCard.jsx` | لا |
| 66 | الملف الشخصي: القدرات والتعديل | 04 | 65 | `Profile.jsx`، `CapabilityRow.jsx` | لا |
| 67 | الإعدادات: بياناتي | 05 | 66 | `Settings.jsx`، `SettingsRow.jsx` | لا (النصوص حرفيًا) |
| 68 | صفحة المساعدة والتذييل | 05 | 67 | `Help.jsx`، `Footer.jsx` | لا |
| 69 | الواجهة الجديدة تصبح الافتراضية | 05 | 68 | `src/main.jsx`، `usability-budget.json` | لا |
| 70 | حذف الواجهة القديمة | 06 | 69 (+ أسبوع استخدام) | المكونات وملفات CSS القديمة، `check-performance.mjs` | لا |
| 71 | إمكانية الوصول والعربية والصور المرجعية | 06 | 70 | `a11y-all-views.spec.js`، `visual.spec.js` | لا |
| 72 | التوثيق والميزانيات وفهرس السجلات | 06 | 71 | `README.md`، `docs/*.md`، `log/README.md` | لا |
| 73 | القياس النهائي وحقيبة جلسات الطلاب | 06 | 72 | `measure-rebuild.mjs`، `docs/REBUILD_REPORT.md` | القياس لا؛ **الجلسات الحقيقية نعم** |

## ترتيب التنفيذ الكامل (القديم والجديد معًا)
لا مهمتان في وقت واحد أبدًا. كل سطر يبدأ بعد دمج PR السابق.

0. **قبل المهمة 45:** ادمج PR رقم 41 (المهمة 38b). افتح PR للمهمة 40 (الفرع `ai/regression-guard`) وادمجه. ثم `git switch main` و`git pull`. إذا قال git إن `main` و`origin/main` «تباعدا» (diverged)، فالكومِتات الثمانية المحلية صارت على GitHub عبر هذين الـ PR؛ تحقق بـ `git log origin/main..main`، وفقط إذا كانت كل الكومِتات المعروضة جزءًا من PR 41 أو المهمة 40 نفّذ `git reset --hard origin/main`. إن لم تكن متأكدًا اطلب من Claude أن يتحقق معك.
1. **45 ← 46 ← 47 ← 48 ← 49** (الأساس).
2. **31** (أمجد: حقيبة مراجعة القسم). أدوات فقط؛ ابدأها مبكرًا لأن القسم يحتاج وقتًا للرد.
3. **42** (Nazeh: قياس بحث المسارات بـ MiniLM). مستقلة؛ في أي وقت من هنا.
4. **50 ← 51 ← 52 ← 53**، ثم **54**: افتح الـ PR واكتب فيه «Needs supervisor approval» و**أكمل 55 دون انتظار**، وادمج 54 حين تصل الموافقة (بعد rebase).
5. **55** (الكلية من الكشف).
6. **37** (العلوم والطب: تحضير فقط). بعد 55 لأن الاثنتين تعدّلان `src/catalog/colleges.js`.
7. **56 ← 57**.
8. **36** (مراجعة قائمة مسار التعلم). بعد 57 لأن 57 توسّع القائمة ومخططها.
9. **58**.
10. **33 ← 34** (تحديث الأنطولوجيا وأسئلة الكفاءة؛ 33 تحتاج موافقة). قبل إعادة البناء حين لا يتحرك أي ملف واجهة.
11. **59 ← 60 ← 61 ← 62 ← 63 ← 64 ← 65 ← 66 ← 67 ← 68 ← 69**.
12. **70** (حذف الواجهة القديمة) بعد أسبوع على الأقل من نشر 69.
13. **44** (عدّ القبول والرفض في التجربة؛ موافقة)، مربوطة بأزرار البطاقات الجديدة («سآخذ هذا المقرر»، «ليس لي») بدل قائمة الفرص القديمة. ثم **43** إذا انتهت المهمة 39 (تمس خطوة المشاريع).
14. **71 ← 72 ← 73**.

**متى ما جهز الجزء البشري** (أدخلها بين مهمتين مما سبق، واحدة كل مرة):
- **32 ← 35** حين تصل إجابات القسم (كلتاهما تحتاج موافقة)، وبعد 55 (تشتركان مع 54 و55 في `recompute.js` و`levelReasons.js`).
- **39 ← 41 ← 43** حين تُجمَّد مجموعة الاختبار البشرية (المهمة 38). يمكن تشغيل 41 قبل ذلك على مجموعة التطوير فقط.

### المهام القديمة: ما زال ساريًا وما تستبدله إعادة البناء
| المهام | حالتها اليوم | في هذه الخطة |
|---|---|---|
| 01–19 | مدموجة | قواعدها باقية (خريطة المقررات، مستويات الدليل، عبارة «دليل لا ضمان»، إعادة الحساب، الحذف والسحب، المحرك المحلي، ميزانية النقرات، حراسة الشبكة، وضع التجربة). شاشات 09–14 و19 **تستبدلها** المهام 60–66، ولا يُعاد تشغيل شيء. |
| 20–30 | كلها مدموجة | **تُتخطى؛ إعادة البناء تستبدل شاشاتها:** 21 و22 ← 62؛ 23 و24 ← 65؛ 26 ← 60؛ 27 ← 67؛ 28 ← نصوص الشاشات الجديدة؛ 29 ← لوحة الأسباب في 66. **حمايتها تبقى** وتنتقل للواجهة الجديدة: 20 (الرجوع والتحديث وروابط `?app=`) ← 60 و69؛ 25 (رسالة واحدة في كل مرة) ← 60؛ 30 (طول الصفحة و360px وفحص axe) ← 69 و71. |
| 31–37 | لم تبدأ | كلها سارية وفي الترتيب أعلاه. 36 تراجع القائمة الموسعة من 57، و37 تستخدم ربط الكلية من 53. |
| 38a | مدموجة (PR 40) | منتهية. |
| 38b | PR 41 مفتوح | يُدمج قبل 45. |
| 40 | محلية فقط | افتح الـ PR وادمجه قبل 45. |
| 39، 41–44 | لم تبدأ | سارية؛ 44 تنقل أحداثها إلى البطاقات الجديدة (65). |

## ما يبقى للبشر (ولماذا)
طلب أمجد أن ينجز الكود كل ما يستطيع. كل مهمة هنا تجهّز السكربتات والقوالب والفحوص والملفات التجريبية. لا ينتظر البشر إلا ما يشترطه الدكتور:
- **صياغة الموافقات:** لا مهمة تغيّر جملة موافقة؛ وإن لزم يومًا كُتب في الـ PR «Needs supervisor approval».
- **قواعد الدليل والثقة:** المهمة 54 (TR وP)، والقديمة 32 و35 و41 و43.
- **تغييرات الأنطولوجيا:** القديمة 33 (و34 إن أضافت علاقة). المهمتان 56 و58 لا تكتبان شيئًا في الأنطولوجيا عن قصد.
- **جلسات الطلاب الحقيقية:** المهمة 73 تجهّز الحقيبة، والجلسات لا تُعقد إلا بعد الموافقة (وكذلك 44).
قرارات اتخذتها بنفسي ضمن القواعد الحالية (يمكن تغيير أي منها بسبب مكتوب في الـ PR): ما يُبقى أو يُنقل أو يُحذف في إعادة البناء (قائمة المهمة 45)؛ ثلاث تبويبات (الرئيسية، خطتي، الملف)؛ `?ui=next` مفتاحًا للتبديل؛ جملة «كلماتك توجّه اقتراحاتك ولا تُحتسب دليلًا أبدًا»؛ مقررات الجامعة فقط من دليل كلية الحاسبات الموجود في المستودع وكل ما عداها يبقى «مثالًا توضيحيًا»؛ الملف الممسوح يحصل على رسالة واضحة أولًا ولا يُقرأ بالتعرف الضوئي إلا عند الطلب؛ مربع لصق «الاهتمامات الرقمية» ينتقل إلى الملف ← المزيد.

## طريقة تشغيل مهمة بـ Claude Code (للمبتدئ)
1. **افتح المشروع:** شغّل VS Code ← File ← Open Folder ← اختر مجلد `KAMIN`.
2. **تأكد أن المهمة السابقة انتهت:** في GitHub (AmjdFouad/KAMIN ← Pull requests) يجب أن يكون PR المهمة السابقة **Merged**.
3. **حدّث main:** في VS Code: Terminal ← New Terminal، ثم اكتب:
   ```bash
   git switch main
   ```
   ```bash
   git pull
   ```
4. **افتح Claude Code** (أيقونة Claude في الشريط الجانبي لـ VS Code، أو اكتب `claude` في الطرفية).
5. **الصق هذا الطلب** بعد تغيير `NN` ومسار الملف إلى المهمة التي تشغّلها:
   ```
   Read Tasks/review-2026-11-17/00-README.md and Tasks/review-2026-11-17/<folder>/<NN-file-name>.md.
   Do Task NN exactly as written, and nothing from any other task.
   1. Make sure main is up to date (git switch main, git pull), then create the branch named in the
      task's title line from main.
   2. Run npm test before changing anything and tell me the result.
   3. Do every item under "Required" and add the tests the task asks for.
   4. Run npm test, npm run build and npm run e2e. All must pass; never skip or delete a test.
   5. Write log/task-NN.md like the other log files and add a row to log/README.md.
   6. Commit, push the branch, and open a pull request into main with the acceptance criteria
      as a checklist.
   Stop and ask me before anything that needs supervisor approval. Never merge the pull request yourself.
   Reply to me in Arabic.
   ```
6. **راجع:** اقرأ ملخص Claude، وافتح الـ PR في GitHub ← «Files changed»، ونفّذ «How to verify by hand» في ملف المهمة. انتظر حتى يصبح فحص GitHub («Kamin Quality Gate») أخضر.
7. **ادمج:** في صفحة الـ PR: «Merge pull request» ← «Confirm merge» ← «Delete branch».
8. **حدّث main مرة أخرى** (الخطوة 3) ثم ابدأ المهمة التالية. **كل مهمة في فرع جديد من main المحدّث، ولا مهمتان في وقت واحد أبدًا.**

**ملاحظة اللغة:** أمجد يكتب أحيانًا لـ Claude بالإنجليزية، لكن الفريق يفضّل الردود بالعربية، لذلك ينتهي الطلب بعبارة «Reply to me in Arabic» (أبقها).

### إذا فشل اختبار
- **على جهازك:** قل لـ Claude: «npm test (أو npm run e2e) يفشل: <الصق اسم الاختبار ورسالة الخطأ>. ابحث عن السبب في تغيير هذه المهمة وأصلحه، ولا تتخطَّ الاختبار ولا تضعفه ولا تحذفه». إذا كان الفشل في جزء لا تمسه المهمة فاطلب منه التوقف والشرح قبل أي تغيير.
- **على GitHub (علامة حمراء):** افتح الفحص ← «Details»، وانسخ اسم الاختبار الفاشل والخطأ، والصقهما لـ Claude مع الجملة نفسها.
- **يفشل على Windows فقط وهو أخضر على GitHub:** أخبر Claude بذلك؛ بعض اختبارات التخطيط تقيس بشكل مختلف على Windows (انظر `log/task-30.md`)، والمهمة 48 تزيل أغلب هذه الفروق.

### إذا ظهر تعارض دمج (merge conflict)
يقول GitHub «This branch has conflicts». في VS Code:
```bash
git switch <فرع المهمة>
```
```bash
git fetch origin
```
```bash
git merge origin/main
```
ثم قل لـ Claude: «Resolve the merge conflicts, keep both sides' changes, run npm test, npm run build and npm run e2e, then commit and push». اقرأ النتيجة قبل دمج الـ PR.

### كيف تتراجع عن مهمة
- **قبل الدمج:** أغلق الـ PR في GitHub، ولا يصل شيء إلى `main`.
- **بعد الدمج:** افتح الـ PR المدموج في GitHub ← «Revert»، فيُنشأ PR جديد ← انتظر العلامة الخضراء ← ادمجه ← `git pull`. كل ملف `log/task-NN.md` يذكر ما يجب التراجع عنه معه.
- **لا** تستخدم force-push على `main` أبدًا، ولا تحذف تاريخه.
