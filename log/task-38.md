# Task 38a: The human test-set kit (spreadsheets in, testset-v2 out)

- **Date:** 2026-11-16
- **Branch:** `ai/v2-kit`, created from `main` at `eb8bbb0` (Task 28, PR #39, merged). Worktree `C:\Users\Nazeh\Desktop\KAMIN-t38`.
- **Commits:**
  - `cecae42`: the kit, checks, tests and docs; Task 28's merge recorded in `log/task-28.md` and `log/README.md`.
  - `886aed6`: `public/tests.html` from CI run 43950607842's reports with `cecae42` checked out; this log.
  - `ad1c5fb`: review follow-up: "3 positive cases (final agreed labels)" everywhere, the rule marked pending supervisor confirmation, +1 test.
  - The last commit: `public/tests.html` from CI run 43961566655's reports with `ad1c5fb` checked out; this log.
- **PR:** https://github.com/AmjdFouad/KAMIN/pull/40 (base `main`).
- **Merged:** 2026-11-16 22:20 UTC with the project owner's approval at `1886cb2`. Merge commit `71962cbde3c661b895b545f51d3219f0b396dd4b` (parents `eb8bbb0`, the previous `main`, and `1886cb2`, this branch); its tree is identical to `1886cb2`. Post-merge CI on `main`: run 43969035462 ("Kamin Quality Gate", push on `71962cb`), success: unit 465 / 465, browser 660 / 660 (0 on retry), visual 96 / 96. Recorded from the Task 38b branch (`main` is never pushed to directly).
- **After merge (2026-11-17):** the supervisor approved the 3-positive-cases rule together with Claude's role (reported by the project owner). Task 38b replaced the "pending supervisor confirmation" notes with the approval; the history above is left as it was.
- **Part of Task 38:** this is **38a** (the kit for the human set). **38b** (Claude-drafted cases, kept in separate files, labelled by two human reviewers) and **38c** (an AI-written diagnostic set that never enters any metric) follow in their own PRs, after this one merges, because they reuse its files.
- **Supervisor approval:** not needed for the kit. The protocol gains one stricter rule (every capability in at least 3 **positive** cases, i.e. cases whose final agreed labels include it), decided by the project owner; it is recorded in `docs/EVALUATION_PROTOCOL.md` §4 as **pending supervisor confirmation**. It is not covered by the supervisor's approval of Claude's role. The supervisor's approval of Claude writing, reviewing and evaluating cases (reported by the project owner on 2026-11-16) is recorded there too; it applies to 38b and 38c.

## Why
`testset-v2.json`, the human-written two-reviewer set that gives the official result, has 0 cases. The only way to add one was editing JSON by hand, so it never got written. Every number the project reports, including the 88.1% the engine in the app was approved on, stays preliminary until it exists.

## What changed
- **Templates** (`eval/project-suggest/v2-kit/`, UTF-8 with BOM so Excel shows Arabic):
  - `cases-template.csv`: `id, lang, category, text, writer_role, author, target`. No labels.
  - `labels-template.csv`: `id, text`, one column per capability headed `<id> (<Arabic label> / <English label>)`, then `note`. Values `1` or empty.
  - `coverage-quota.csv`: what the set must reach (cases per language, synonym, should-abstain and dialect cases, at least 3 positive cases per capability), with the minimum and the aim.
  - `disagreements.md`: written by `import-v2` / `resolve-v2`; a short starting file until the first import.
  - `GUIDE.md`: Arabic and English. What a case is, the rules (people write every text; no AI tool to write, rephrase, translate or label; real FCIT student work, no personal data; no copying from the dev, v1 or ai-v2 sets; nobody runs a method before the freeze; each reviewer labels alone), the 11 capabilities with their meanings (from `skill-descriptions.json`), the categories, the quota and its limitation, and every step with the exact command. It has no example sentences, so it does not shape what writers write.
  - `work/` is git-ignored: the writers' and reviewers' sheets stay private until import.
- **Commands** (`eval/project-suggest/eval.mjs`, logic in `lib.mjs`):
  - `coverage <cases.csv | set.json>`: live coverage while writing (cases per language and category; cases per capability, from the writers' targets before labelling and from the agreed labels after), with what is still needed.
  - `labels-sheet <cases.csv> <out.csv>`: a blank sheet for one reviewer (ids and texts only, no targets); never overwrites a file.
  - `import-v2 <cases.csv> <labelsA.csv> <labelsB.csv> --reviewer-a <role> --reviewer-b <role> [--set] [--report]`: builds the v2 set with both reviewers' labels, Cohen's kappa, observed and exact-case agreement; where A and B agree, `agreed` = their labels; where they differ, the case waits for resolve. It lists every disagreement in `disagreements.md`, prints the coverage and the `check --v2` result, writes nothing if a sheet has a problem, never writes a frozen set, and refuses to overwrite resolved labels without `--replace`.
  - `resolve-v2 <resolved.csv>`: the reviewers' agreed labels (same sheet shape; `note` is the reason). Every disagreement must be resolved with a reason; a case where they agreed may change only with a reason. The per-reviewer labels and the agreement stay in the file.
  - `check` now prints warnings (they do not block) before the problems.
- **Checks** (`checkSetV2`, used by `check --v2` and `freeze`):
  - Blocking: the six categories of the Task 38 spec (`mixed` still accepted for older files); **every capability in at least 3 positive cases** (final agreed labels, both languages together); a case whose letters are mostly in the other language's script; a text equal to one in the development, v1 **or ai-v2** set after normalising punctuation, letter case and Arabic spelling (before: dev and v1 only, exact text).
  - Warnings: a text close to one in those sets (word overlap ≥ 0.7 or character-trigram overlap ≥ 0.8, at least 4 words); a capability with no case in one language; a should-abstain case a reviewer labelled, until resolved; a labelled category whose agreed labels are empty.
  - Reviewer sheets: a missing or extra case, an unknown capability column, a value other than `1`/empty, or the same person as both reviewers is refused at import.
- **Docs:** `eval/project-suggest/README.md` (the kit, the case format with `writerRole`, the new rules); `docs/EVALUATION_PROTOCOL.md` §4 gains "Changes to this section (Task 38, 2026-11-16)": the categories, the 3-per-capability rule with its limitation, the copy and language checks, how the set is built, and the approved use of Claude-drafted cases (separate files, origin on every case, human-only and combined results reported separately, never in `testset-v2.json`). The rule "texts are written by people, never generated by an AI model" for `testset-v2.json` is unchanged.

## Different from the spec (and why)
- **`author` column added** to the cases template: the protocol and `check --v2` require an author (initials or pseudonym) on every case; the spec's column list did not have it.
- **`target` column added** (optional): live coverage while writing needs to know which capability a writer meant. It is for planning only, never imported and never shown to reviewers (the labels sheet has no target), so the reviewers stay blind and the spec's "no labels in this file" holds for what is imported.
- **`text` column in the labels sheet**, read-only, so a reviewer can label in one sheet. Import uses the cases sheet's text and warns if a reviewer's copy differs.
- **`coverage` and `labels-sheet` commands**: not in the spec; they make the quota and the blind labelling practical without code.
- **Categories:** the harness accepted `direct, synonym, dialect, should-abstain, mixed`; the spec and ai-v2 use `direct, synonym, tech-name, multi, should-abstain, dialect`. Both lists are now accepted.
- **ai-v2 added to the copy check**, which compares normalised text, not only the exact text.

## The 3-per-capability rule: feasible, with limits
- 11 capabilities × 3 = 33 positive labels at least. At the protocol minimum (20 + 20 cases, at least 4 of them should-abstain), 36 labelled cases at v1's rate of about 1.3 labels per case give about 46, so the total fits. The distribution does not happen by itself: `db-operations` had 2 positives in v1, ai-v2 and the dev set; `software` 2 in v1; `systems-analysis` 2 in ai-v2. The quota sheet and `coverage` exist so writers aim for it; 30 + 30 cases leave room for 1 per language per capability.
- With 3 positive cases a capability's recall can only be 0, 33, 67 or 100%, and "2 of 3" has a 95% interval of roughly 21–94%. Per-capability results are indicative; the official claim stays overall precision, recall and F1 per language. This is written in the GUIDE, the README and the protocol.

## Review follow-up (owner's questions on PR #40, 2026-11-17)
- **Positive cases, not mentions: verified.** The minimum was already enforced on **positive cases**: `capabilityCoverage()` counts, per capability, the cases whose **final agreed labels** (`labels.agreed`, equal to `expected`) include it, once per case. It never reads the text. A label from one reviewer only does not count, and neither does an unresolved disagreement (its agreed labels stay empty until `resolve-v2`). Should-abstain cases cannot count (their labels must be empty). The writers' `target` is used only by the planning view of `coverage` on a cases sheet; it is never stored in the set, so `import-v2`, `check --v2` and `freeze` cannot count it. There are no spreadsheet formulas; the quota sheet is plain CSV.
- **What changed:** wording only, so nothing can be misread as "appears in 3 cases": the GUIDE (English and Arabic), the quota sheet's "counted how" column, the `coverage` report header (positive vs planned cases), the README, the protocol and code comments now say "3 positive cases (final agreed labels)". One test was added that proves a text mention, a single reviewer's label, an unresolved disagreement and a duplicate label in one case do not count, and that three agreed positives pass. No check logic, threshold or dataset changed.
- **Approval kept separate:** the supervisor's approval covers Claude's role in writing, reviewing and evaluating test cases (38b, 38c). The 3-positive-case rule is the project owner's decision and is marked **pending supervisor confirmation** in the protocol, the GUIDE (both languages), the README, the quota sheet, the `coverage` report and the code. Nothing claims the supervisor approved it.

## Tests (`tests/evalHarness.test.js`, +11; no new test file)
- Templates: BOM, exact columns, every capability with its Arabic and English label; quota rows.
- GUIDE: both languages, all 11 ids, the rules.
- CSV parsing: BOM, quotes, commas and line breaks in a cell, CRLF; round trip with Arabic.
- Import of the fixture sheets: 44 cases, both label sets, kappa between 0.9 and 1 over 484 decisions, no target stored, `expected` = `agreed`; `check --v2` reports exactly the 3 open disagreements; `disagreements.md` lists them.
- Resolve: the reason is stored, the set passes `check --v2` with kappa reported; a resolved sheet that leaves a disagreement open is refused.
- Refusals: a reviewer sheet missing a case, an unknown capability column, a value other than 1, the same person twice.
- Blank labels sheet: every id and text, no target.
- Positive cases only (added in the review follow-up): a mention in the text, one reviewer's label, an unresolved disagreement and a duplicate label do not count; three agreed positives pass.
- Checks: wrong language (and tool names in Latin letters inside Arabic are fine), a copy of an ai-v2 text in other letter case and punctuation (blocks), a close text (warns only), a capability with 0 cases (blocks), a capability only in English with 3 cases (warns only).
- Coverage from targets and from agreed labels, with the gaps.
- Command line on a temporary copy: import-v2 → resolve-v2 → `check --v2` passes; importing over resolved labels is refused; a frozen set is never written; a broken sheet writes nothing; the repository's `testset-v2.json` has the same sha256 before and after.
- Fixtures (`tests/fixtures/v2-kit/`) are clearly fake: "Fixture case en-01: placeholder text, not a real description." and the Arabic equivalent. No real description and no AI-written case text is in this PR.

## Results
**Windows** (this machine, before any change on `eb8bbb0`): unit 454 / 454.
- After the change: unit **464 / 464** (44 files; +10), and **465 / 465** after the review follow-up (full e2e again 660 / 660); build 224.3 / 228 KiB (unchanged: nothing in the app changed).
- `testset-v2.json`, `testset.json`, `testset-ai-v2.json`, `dev-set.json` and their lock files are byte-identical (`git diff` empty); `check` passes on v1, ai-v2 and dev as before.
- Full e2e: **660 / 660** (0 failed, 0 flaky; the app is unchanged).

**GitHub CI** (Linux, every step of `ci.yml`):
- **Run 43950607842 on `cecae42`:**
  - Unit **464 / 464** (44 files; +10).
  - E2E **660 passed, 0 failed, 0 on retry** (unchanged).
  - Visual **96 / 96**.
  - Only `test:report --check-committed` failed, as expected (the committed page claimed 454 unit tests). `public/tests.html` was regenerated with `npm run test:report` from this run's reports with `cecae42` checked out (clean tree).
- **Run 43961566655 on `ad1c5fb`** (the review follow-up):
  - Unit **465 / 465** (+1); e2e **660 / 660**, 0 on retry; visual **96 / 96**.
  - Only `test:report --check-committed` failed, as expected (the page claimed 464 unit tests). `public/tests.html` was regenerated from this run's reports with `ad1c5fb` checked out (clean tree).

## How to undo
- **Not merged yet:** close the PR.
- **After merging:** `git revert -m 1 <merge commit>`. The v2 set itself is not touched by this task, so reverting removes only the kit, the checks and the docs. If people have already imported a set with the kit, keep `testset-v2.json`; it stays valid JSON for the older harness, which ignores `kit`, `writerRole` and `status`, but the older check would not know `tech-name` and `multi`.
