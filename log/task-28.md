# Task 28: Plain words on the remaining screens (Interests, Show connections, Matches, Courses)

- **Date:** 2026-11-16
- **Branch:** `ui2/plain-copy-2`, created from `main` at `9eed3f8` (PR #38, task briefs 31–44, on top of `9d15925`, Task 29, PR #37, merged). `main` holds every earlier task (20, 21, 22, 23, 24, 25, 26, 27, 29, 30). Worktree `C:\Users\Nazeh\Desktop\KAMIN-t28`.
- **Commits:**
  - `2fa4423`: the dictionary, the four screens, styles, tests, budgets; Task 29's merge recorded in `log/task-29.md` and `log/README.md`. The consent sentence is **not** changed here.
  - `cce60c0`: **Needs supervisor approval.** The Interests & goal consent sentence and its usage-log line, and the tests that name it. Reverting this commit alone restores the old sentence.
  - The page-and-log commit: `public/tests.html` from CI run 43929320708's reports with `cce60c0` checked out, the Linux page-length numbers, this log.
- **PR:** https://github.com/AmjdFouad/KAMIN/pull/39 (base `main`).
- **Merged:** 2026-11-16 19:20 UTC, after the supervisor approved the consent wording in `cce60c0` and with the project owner's approval. Merge commit `eb8bbb09c8a6a282c5d3c2d3e2752524206b1605` (parents `9eed3f8`, the previous `main`, and `b9ea10c`, this branch); its tree is identical to `b9ea10c`. Post-merge CI on `main`: run 43938325034 ("Kamin Quality Gate", push on `eb8bbb0`), success: unit 454 / 454, browser 660 / 660 (0 on retry), visual 96 / 96. Recorded from the Task 38 branch (`main` is never pushed to directly).
- **Size:** `2fa4423` 32 files, +398 / −94 (no new source file); `cce60c0` 5 files, +17 / −10.
- **Supervisor approval needed:** yes, for `cce60c0` only (the consent sentence names what the student consents to). Everything else is wording outside consent and trust messages.

## Why
Task 12 cleaned the start, review, dashboard and My data screens and left the rest on purpose. Interests & goal, Show connections and Matches still showed internal names: "Person 360", "360°", "Rule R1 derives…", "R1 · kamin-relations-v2", "Inspect RDF / JSON-LD relationships", "TRACEABLE SEMANTIC INFERENCE", "What did Kamin infer?", the Holland/RIASEC labels ("Realistic / hands-on", "Conventional / structured"), rule version strings and "not numerically calibrated".

## How the list was made
A throwaway probe (not committed) walked the four screens in both languages on the built app, opened every `<details>` that is not "Technical details", removed `.tech-details` and listed every line with a Task 28 word or a Task 12 term. Before: 2 lines on Interests (consent, "360°") plus the six labels, 12–14 on Show connections, 4–5 in the opened Matches rows, the research notes ("semantic model", "RDF/JSON-LD") and the meaning-based suggestions ("LOCAL SEMANTIC EXPLORATION", "semantic similarity", "personality inference"). After `2fa4423`: only the consent sentence. After `cce60c0`: nothing. The new unit test then found one more sentence the probe's path had not shown ("…in the semantic graph", when a goal fits).

## What changed
- **Dictionary** (`src/content/plainTerms.js`):
  - `PLAIN_TERMS` gains Person 360 / 360° → "your profile" / «ملفك», inference, rule R1, kamin-relations, semantic, multi-dimensional, calibrated.
  - `INTEREST_AREAS`: the six Holland areas as activity words, with the letter and Holland name for reviewers.

    | id (stored, unchanged) | English | Arabic | Technical details |
    |---|---|---|---|
    | `realistic` | Building and fixing things | بناء الأشياء وإصلاحها | R · Realistic |
    | `investigative` | Solving problems and analysing | حل المشكلات والتحليل | I · Investigative |
    | `artistic` | Creating and designing | الإبداع والتصميم | A · Artistic |
    | `social` | Helping and teaching | مساعدة الآخرين وتعليمهم | S · Social |
    | `enterprising` | Leading and persuading | القيادة والإقناع | E · Enterprising |
    | `conventional` | Organising and keeping order | التنظيم وحفظ الترتيب | C · Conventional |

  - `SCREEN_JARGON` and `jargonIn(text)`: the acceptance list (`360`, `Person 360`, `RDF`, `JSON-LD`, `kamin-relations`, `inference`, `semantic`, `Realistic`, `Conventional`, `multi-dimensional`, and Arabic «استدلال», «دلالي», «واقعي», «تقليدي»), Latin words ignoring case, plus `R1`–`R4` and `infer` as whole words.
- **Interests & goal** (`StudentInsight.jsx`, `ProfileNetwork.jsx`, `SemanticRecall.jsx`, `insight.js`, `psychometrics/registry.js`):
  - Title "Your interests and goal" / «اهتماماتك وهدفك» before and after consent; each intro one sentence (≤ 20 words).
  - The unlabeled row of six coloured icons is removed (spec item 4, option "nothing"); the three cards keep their icons, now `aria-hidden`.
  - The interest choices use the activity words; the ids stay the RIASEC names, so a saved profile loads and shows the same choice. Under the choices, a "Technical details" lists R / I / A / S / E / C with the Holland names.
  - The "360°" badge on the "You" node is gone.
  - Research notes (O*NET Work Values / Work Styles) say what they mean without "semantic model" or "RDF/JSON-LD".
  - Meaning-based suggestions: «اقتراحات حسب المعنى · على جهازك · تجريبي» / "SUGGESTIONS BY MEANING · ON YOUR DEVICE · TRIAL", "Suggested because the meaning is close", "What KAMIN checks", "…make no guess about your personality". The download-and-consent box of that feature is unchanged.
- **Show connections** (`DecisionStudio.jsx`, `InferenceExplorer.jsx`, `RelationshipNetwork.jsx`, `network/relationships.js`):
  - "Based on fixed rules and course links on your device, without an outside chat model."
  - The chain: "HOW THIS LINK WAS MADE", "What did KAMIN connect?", step 3 "THE LINK", "KAMIN joins the two facts through what they share and links you to the pathway." The picker no longer starts each option with the rule id.
  - The map: the edge label is "requirement evidence" (no "· R1"); its source says "A fixed rule joins your record, the course map and the requirement; not overall readiness."; the route says "A fixed rule links you to this requirement." The rule id and version stay on the edge as `technical` and show under "Technical details" in "Inspect path relationships and sources".
  - "Technical details" (the old RDF / JSON-LD `<details>`, now `TechDetails` with class `inference-technical`): "Rule: R1 · kamin-relations-v2", the named-graphs sentence, the triples table, **Download graph as JSON-LD**, the engine sentence. The node identifier (`urn:kamin:…`) is a real "Technical details" too.
  - `TechDetails` takes an optional `className`.
- **Matches** (`MatchList.jsx`, `matching/engine.js`, `matching/targets.js`):
  - Title "Your matches and why" / «فرصك وأسبابها» (Arabic «المفسّرة» is a Task 12 term).
  - Opened row: "What supports this pathway", "How your courses lead here", "Related occupations" (was "Opportunity knowledge graph" + `kamin-ict-kg-v1`), and "1 of 2 requirements have an evidence path · a count, not a score" (was "1/2 evidence paths · not numerically calibrated"; with no graph trace: "No score is given").
  - The governance line (catalog version, review date, review owner, validity scope, SSCO), the rule version and the occupation-network version are in the row's "Technical details" (`.match-technical`). The pathway reference link and "Kamin requirements are provisional…" stay visible.
  - Engine text: "Evidence path: CPIT-251 → …" (was "Semantic path"), "Your declared goal is linked to this pathway in the KAMIN catalog." (was "…in the semantic graph").
  - English job subtitle "Example job profile — not a job posting" (was "Reference occupation profile — …"); Arabic unchanged.
- **Courses:** already free of these words; now covered by the test.
- **Styles:** the removed icon row's and badge's rules deleted (`experience.css`); `dl` and `ul` inside "Technical details" spaced with tokens (`styles.css`).

## Needs supervisor approval (`cce60c0`)
| | Old (kept in `2fa4423`) | New |
|---|---|---|
| en | I consent to building my Person 360 profile using my choices locally in the browser. I can withdraw this consent and delete them later. | I agree that KAMIN builds my interests profile from my choices, here in this browser. I can withdraw this consent and delete my choices later. |
| ar | أوافق على بناء ملف Person 360 باستخدام اختياراتي محليًا في المتصفح، ويمكنني سحب موافقتي وحذفها لاحقًا. | أوافق على أن يبني كامن ملف اهتماماتي من اختياراتي، هنا في هذا المتصفح، ويمكنني سحب موافقتي وحذف اختياراتي لاحقًا. |

- Same meaning: what is built, from what, where, withdrawable, deletable ("them" in the old English sentence are the choices, so the new one says "my choices").
- The usage-log line follows: "Interests profile consent granted" / «منح موافقة ملف الاهتمامات» (was "Student 360 consent granted" / «منح موافقة بصمة الطالب 360»). Entries already in a saved log keep their old text.
- The consent key (`consents.insight`) and every stored field are unchanged.
- In `2fa4423` the e2e plain-copy test skips only the consent label; `cce60c0` removes that exception. The six specs that tick the consent box find it through `INSIGHT_CONSENT` in `e2e/nav.js`, so `cce60c0` changes one line there.

## Different from the spec (and why)
- **"Start my profile" / «ابدأ بصمتي» is unchanged.** It is not in the spec's list and «بصمتي» ("my fingerprint") is a metaphor, not a technical term; renaming it would touch 9 specs. It can follow the consent wording if the supervisor wants one name.
- **The Privacy page's consent («بناء بصمة الطالب الذاتية» / "Build my self-reported Student Insight profile")** is not one of the Task 28 screens and Task 27 froze consent wording there; unchanged.
- **Public pages** (`scripts/public-page-content.mjs`, landing «للاستكشاف المتقدم: … والاستدلال») still mention Person 360 / inference; out of scope (in-app screens only). The landing's network demo uses the same components, so it shows the new words; it sits in a closed `<details>`, so no visual baseline changed.
- **"No percentage is shown until it is calibrated" (Courses)** is kept: "calibrated" is not in the acceptance list and the sentence is a trust message.
- **Titles ≤ 6 words and one-sentence intros** are checked on the strings that moved to `i18n.js` (`screens.insight`, `screens.studio`, `screens.matches`), with Task 12's existing test.

## Budgets (`e2e/usability-budget.json`), only down
- `screens.insight`: 1.3 / 1.4 / 1.6 / 1.8 → **1 / 1.1 / 1.4 / 1.5** (desktop ar / en, phone ar / en; Linux).
- `screens.studio`: 4.7 / 5.1 / 5.6 / 6.4 → **4.6 / 5 / 5.4 / 6** (Linux; the first commit had the Windows phone ar number, 5.3).
- `sidewaysScroll360.insight` deleted: its one item ("intro 14px too wide") was the icon row.
- No click or choice budget changed. Matches and Courses page lengths are unchanged (the moved lines were inside opened rows).

## Tests
- **`tests/plainCopy.test.js` +12** (existing tests untouched; `SCREENS` now also covers `insight`, `studio`, `matches`):
  - `jargonIn` finds the Task 28 words and nothing in plain text ("information", "inferred", "R10").
  - The dictionary has both languages for every new term, in plain words.
  - The three screens' copy has no Task 28 word outside `technical`; the technical text keeps JSON-LD, the rule placeholder and RIASEC.
  - Interest ids unchanged, labels equal `INTEREST_AREAS`, codes spell RIASEC; a saved `realistic` profile still works.
  - Research notes in plain words.
  - Engine reasons (every pathway, both languages) and the connections map (labels, sources, routes) have no Task 28 word; the rule id is in `technical`.
  - The consent sentences, pinned (`cce60c0`).
- **`e2e/plain-copy.spec.js` +1 per language × 2 projects:** Interests before and after consent (with an interest chosen), Interests with the approved example, Show connections (network, guide, plan), Matches (list, every row's content, one row opened), Courses. Every non-technical `<details>` is opened; the text outside `.tech-details` must have no Task 28 word and no Task 12 term. It also checks the icon row is gone, the card icons are `aria-hidden`, and that the RIASEC codes, the rule version, the JSON-LD download and the governance line are one click away.
- **Changed existing tests (old strings or one click deeper):**
  - `tests/relationships.test.js`: the rule id is asserted on `technical` and asserted absent from the visible source.
  - `e2e/kamin.spec.js`: the Interests title, the Matches title, "a count, not a score" instead of "غير معاير رقميًا", the plain heading for evidence paths.
  - `e2e/matches-list.spec.js`: plain heading; the governance line is hidden until "Technical details" is opened, then visible.
  - `e2e/person-first.spec.js`: the new interest labels.
  - `e2e/inference.spec.js`: opens "Technical details" (the proof's only summary, as before) before the JSON-LD download.
  - `digital-interests`, `history`, `kamin`, `knowledge-workspace`, `person-first`, `semantic-tools`: the consent checkbox via `INSIGHT_CONSENT`.

## Results
**Windows** (this machine):
- Before any change: unit 442 / 442; build 223.8 / 228 KiB.
- `2fa4423`: unit **453 / 453**; build **224.3 / 228 KiB** (+0.5). Full e2e (before two wording fixes in `kamin` and `person-first`): 656 passed, 4 failed (those two tests × 2 projects, reading the old Interests title and an old Arabic label); after the fixes the affected specs passed (kamin + person-first 96 / 96; page-length, plain-copy, matches-list, inference, compact-layout, a11y-all-views 62 / 62; the six consent specs 154 / 154). No flaky test. Task 30's known Windows line-break failures did not occur.
- `cce60c0`: unit **454 / 454**; consent-related specs and plain-copy, course-cards, audit-remediation **210 / 210**.

**GitHub CI** (Linux, every step of `ci.yml`):
- **Run 43929320708 on `cce60c0`** (both commits):
  - Unit **454 / 454** (44 files; was 442; +12).
  - E2E **660 passed, 0 failed, 0 on retry, 0 skipped** (was 656; +4 = the new plain-copy test × 2 languages × 2 projects).
  - Visual **96 / 96** (no public page changed).
  - The only failed step was `test:report --check-committed`, as expected (the committed page claimed 442 unit / 656 e2e). `public/tests.html` was regenerated with `npm run test:report` from this run's reports with `cce60c0` checked out (clean tree).
  - **Page length on Linux**: insight desktop ar / en **1 / 1.1** (653 / 690px), phone **1.4 / 1.5** (994 / 1046px); studio desktop **4.6 / 5** (2900 / 3115px), phone **5.4 / 6** (3862 / 4273px); matches and courses unchanged (1.9 / 1.9 / 1.9 / 2; 1.3 / 1.3 / 1.2 / 1.3). At 360px, Interests & goal has no element wider than its box; Show connections still has its two (relationship map, RDF table), as budgeted.

## How to undo
- **Keep everything but the consent sentence:** `git revert cce60c0` (it touches only the sentence, the log line and the tests that name it).
- **Not merged yet:** close the PR.
- **After merging:** `git revert -m 1 <merge commit of the PR>`, or one by one, newest first: the page-and-log commit(s), `cce60c0`, `2fa4423`. Reverting `2fa4423` restores the old words, the icon row and badge, the version lines on screen, and the insight / studio budgets and insight's sideways entry together.
