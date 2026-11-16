# Task 38a: The human test-set kit (spreadsheets in, testset-v2 out)

- **Date:** 2026-11-16
- **Branch:** `ai/v2-kit`, created from `main` at `eb8bbb0` (Task 28, PR #39, merged). Worktree `C:\Users\Nazeh\Desktop\KAMIN-t38`.
- **Commits:**
  - `cecae42`: the kit, checks, tests and docs; Task 28's merge recorded in `log/task-28.md` and `log/README.md`.
  - The page-and-log commit: `public/tests.html` from CI run 43950607842's reports with `cecae42` checked out; this log.
- **PR:** https://github.com/AmjdFouad/KAMIN/pull/40 (base `main`).
- **Part of Task 38:** this is **38a** (the kit for the human set). **38b** (Claude-drafted cases, kept in separate files, labelled by two human reviewers) and **38c** (an AI-written diagnostic set that never enters any metric) follow in their own PRs, after this one merges, because they reuse its files.
- **Supervisor approval:** not needed for the kit. The protocol gains one stricter rule (every capability in at least 3 cases), decided by the project owner; it is recorded in `docs/EVALUATION_PROTOCOL.md` §4 as *to be confirmed by the supervisor*. The supervisor's approval of Claude writing, reviewing and evaluating cases (reported by the project owner on 2026-11-16) is recorded there too; it applies to 38b and 38c.

## Why
`testset-v2.json`, the human-written two-reviewer set that gives the official result, has 0 cases. The only way to add one was editing JSON by hand, so it never got written. Every number the project reports, including the 88.1% the engine in the app was approved on, stays preliminary until it exists.

## What changed
- **Templates** (`eval/project-suggest/v2-kit/`, UTF-8 with BOM so Excel shows Arabic):
  - `cases-template.csv`: `id, lang, category, text, writer_role, author, target`. No labels.
  - `labels-template.csv`: `id, text`, one column per capability headed `<id> (<Arabic label> / <English label>)`, then `note`. Values `1` or empty.
  - `coverage-quota.csv`: what the set must reach (cases per language, synonym, should-abstain and dialect cases, at least 3 cases per capability), with the minimum and the aim.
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
  - Blocking: the six categories of the Task 38 spec (`mixed` still accepted for older files); **every capability in at least 3 cases** (agreed labels, both languages together); a case whose letters are mostly in the other language's script; a text equal to one in the development, v1 **or ai-v2** set after normalising punctuation, letter case and Arabic spelling (before: dev and v1 only, exact text).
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
- With 3 cases a capability's recall can only be 0, 33, 67 or 100%, and "2 of 3" has a 95% interval of roughly 21–94%. Per-capability results are indicative; the official claim stays overall precision, recall and F1 per language. This is written in the GUIDE, the README and the protocol.

## Tests (`tests/evalHarness.test.js`, +10; no new test file)
- Templates: BOM, exact columns, every capability with its Arabic and English label; quota rows.
- GUIDE: both languages, all 11 ids, the rules.
- CSV parsing: BOM, quotes, commas and line breaks in a cell, CRLF; round trip with Arabic.
- Import of the fixture sheets: 44 cases, both label sets, kappa between 0.9 and 1 over 484 decisions, no target stored, `expected` = `agreed`; `check --v2` reports exactly the 3 open disagreements; `disagreements.md` lists them.
- Resolve: the reason is stored, the set passes `check --v2` with kappa reported; a resolved sheet that leaves a disagreement open is refused.
- Refusals: a reviewer sheet missing a case, an unknown capability column, a value other than 1, the same person twice.
- Blank labels sheet: every id and text, no target.
- Checks: wrong language (and tool names in Latin letters inside Arabic are fine), a copy of an ai-v2 text in other letter case and punctuation (blocks), a close text (warns only), a capability with 0 cases (blocks), a capability only in English with 3 cases (warns only).
- Coverage from targets and from agreed labels, with the gaps.
- Command line on a temporary copy: import-v2 → resolve-v2 → `check --v2` passes; importing over resolved labels is refused; a frozen set is never written; a broken sheet writes nothing; the repository's `testset-v2.json` has the same sha256 before and after.
- Fixtures (`tests/fixtures/v2-kit/`) are clearly fake: "Fixture case en-01: placeholder text, not a real description." and the Arabic equivalent. No real description and no AI-written case text is in this PR.

## Results
**Windows** (this machine, before any change on `eb8bbb0`): unit 454 / 454.
- After the change: unit **464 / 464** (44 files; +10); build 224.3 / 228 KiB (unchanged: nothing in the app changed).
- `testset-v2.json`, `testset.json`, `testset-ai-v2.json`, `dev-set.json` and their lock files are byte-identical (`git diff` empty); `check` passes on v1, ai-v2 and dev as before.
- Full e2e: **660 / 660** (0 failed, 0 flaky; the app is unchanged).

**GitHub CI** (Linux, every step of `ci.yml`):
- **Run 43950607842 on `cecae42`:**
  - Unit **464 / 464** (44 files; +10).
  - E2E **660 passed, 0 failed, 0 on retry** (unchanged).
  - Visual **96 / 96**.
  - Only `test:report --check-committed` failed, as expected (the committed page claimed 454 unit tests). `public/tests.html` was regenerated with `npm run test:report` from this run's reports with `cecae42` checked out (clean tree).

## How to undo
- **Not merged yet:** close the PR.
- **After merging:** `git revert -m 1 <merge commit>`. The v2 set itself is not touched by this task, so reverting removes only the kit, the checks and the docs. If people have already imported a set with the kit, keep `testset-v2.json`; it stays valid JSON for the older harness, which ignores `kit`, `writerRole` and `status`, but the older check would not know `tech-name` and `multi`.
