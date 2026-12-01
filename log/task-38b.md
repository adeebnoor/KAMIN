# Task 38b: Claude-drafted test cases, kept apart and reviewed blind by two people

- **Date:** 2026-11-17
- **Branch:** `ai/v2-ai-drafts`, created from `main` at `71962cb` (Task 38a, PR #40, merged). Worktree `C:\Users\Nazeh\Desktop\KAMIN-t38b`.
- **Commits:**
  - `f3db779`: the drafts, Claude's proposed labels and self-review, the review commands, the safeguards, tests and docs; Task 38a's merge recorded in `log/task-38.md` and `log/README.md`.
  - `2becfc8`: `.gitattributes` pins LF for `ai-drafts/*.json` and `ai-drafts/claude/*.json` (their sha256 is recorded in the reviewed set, so a Windows CRLF checkout must not change them); the drafts test checks there is no CR byte.
  - `6ea23c4`: `public/tests.html` from CI run 43972599805's reports with `2becfc8` checked out; this log.
  - `0e12aef`: the owner's audit fixes A–C (see "Follow-up" below).
  - The last commit: `public/tests.html` from a full Linux run of `0e12aef` in `mcr.microsoft.com/playwright:v1.63.0-noble` (CI run 43982829479 could not upload its reports: Actions storage quota); this log.
- **PR:** https://github.com/AmjdFouad/KAMIN/pull/41 (base `main`).
- **Approval:** the supervisor approved Claude generating, reviewing and evaluating test cases, the AI-generated and diagnostic approach, and the minimum of 3 positive cases per capability (reported by the project owner on 2026-11-16 and 2026-11-17). The "pending" notes 38a had put on the 3-positive-cases rule are replaced by that approval in the protocol, the GUIDE, the README, the quota sheet, the `coverage` report and the code.

## Why
The human set (`testset-v2.json`) takes people time. The approved plan adds a second, clearly separate source: cases drafted by Claude, each kept, edited or rejected and labelled by two people who do not see Claude's labels. Its result is reported next to the human-only result, never as it.

## What is in this PR
- **`eval/project-suggest/ai-drafts/drafts.json`**: 40 drafts, 20 Arabic and 20 English, FCIT computing work only.
  - **Text only.** Each case carries `id` (`aid-ar-NN` / `aid-en-NN`), `lang`, `category`, `writtenBy: "ai"`, `model: "claude-opus-5-5"`.
  - **Categories:** direct 5 ar / 7 en; synonym 4 / 4; tech-name 3 / 3; multi 3 / 3; should-abstain 3 / 3; dialect 2 (ar).
  - **Should-abstain drafts:** meetings and attendance only; non-computing volunteering; an intention; course names only; tool names only.
  - **`generation`:** records the model, the date and the method, including what was not opened while drafting (the lexicon term lists, the v1 and dev texts) and what this session had seen (one ai-v2 case and the evaluation code).
- *(As first pushed in `f3db779`; sealed in the follow-up below.)* - **`ai-drafts/claude/proposed-labels.json`**: Claude's proposed labels, with a reason and an ambiguity note per draft. Kept out of the drafts and out of the reviewers' sheets. It is used only after resolution, to compare Claude's labels with the final human labels.
- **`ai-drafts/claude/self-review.md`**: generated from the files and the code checks.
  - **Code checks:** 0 errors, 0 warnings. Highest word overlap with any existing set 0.42; between two drafts 0.25; the near-duplicate threshold is 0.70.
  - **Balance:** every capability has ≥ 3 proposed positives and ≥ 1 in each language.
  - **Wording variety.**
  - **Changes made during review:**
    - three synonym drafts still carried a near-keyword and were reworded (`aid-en-11` "a model", `aid-ar-07` «نسخة», `aid-ar-09` «الانحراف المعياري»);
    - four Arabic drafts were rewritten while drafting because they mirrored English ones.
  - **A per-draft table** and **what reviewers should watch:**
    - 4 medium-ambiguity drafts: `aid-en-17`, `aid-ar-03`, `aid-ar-13`, `aid-ar-15`;
    - the synonym drafts;
    - should-abstain drafts that contain names on purpose.
- **`ai-drafts/README.md`**: the reviewers' guide, Arabic and English:
  - do not open `claude/` before handing in;
  - label alone;
  - write any human v2 cases **before** reading the drafts;
  - when to keep, edit or reject;
  - every step with the exact command.
- **Commands** (`eval.mjs`, logic in `lib.mjs`):
  - `check-drafts`: origin fields; no labels inside the drafts; language; exact and near copies of the dev, v1, ai-v2 **and human v2** sets; duplicates inside the drafts; proposed labels complete, valid and consistent with the category.
  - `ai-review-sheet <out.csv>`: id and text only; no category, no proposed label.
  - `import-ai-review <reviewA.csv> <reviewB.csv> --reviewer-a --reviewer-b`:
    - builds **`testset-ai-v3.json`** (`writtenBy: "ai"`, `humanReviewed: true`, the drafts' sha256 and model, `origin` on every case);
    - records each reviewer's keep / edit / reject counts and labels;
    - records Cohen's kappa on the drafts neither reviewer rejected;
    - writes `ai-drafts/disagreements.md`.
    - A draft is settled only when both kept it with the same labels.
    - It refuses unknown decisions, a rejected draft with labels, an edit without the new text, missing drafts and the same person twice.
    - It never writes `testset-v2.json`.
  - `resolve-ai-review <resolved.csv>`: the final decision, text and labels, with a reason.
    - Rejected drafts move to `rejected` (kept for traceability, never evaluated).
    - An edited draft keeps `origin.draftText` and gets `humanEdited: true`.
    - The kept / edited / rejected counts are recorded.
    - `claudeVsHuman` (Claude's proposed labels vs the final labels) is computed only now.
  - `check` and `freeze` know `testset-ai-v3` (`checkSetAiReviewed`). It requires:
    - the AI origin on the set and on every case;
    - two reviewers;
    - every case settled;
    - agreement and counts recorded and matching;
    - each case in its language;
    - no copy of any other set, the human v2 set included.

    The 3-positive-cases rule is a warning here, because it belongs to the official human set.
- **Safeguards for the human set:**
  - `import-v2` refuses any Claude-drafted text (after normalising).
  - `check --v2` treats a draft text as a copy (it blocks freezing).
  - `import-ai-review` refuses to write `testset-v2.json`.
  - The reviewed AI set fails `check --v2` (`writtenBy` must be `"human"`).
- **`disagreements.md`** now also shows each reviewer's decision and edited text for AI drafts, and lists rejected drafts.
- **Docs:**
  - `docs/EVALUATION_PROTOCOL.md` §4: the approval is recorded, including the 3-positive-cases rule, and the Task 38b files and safeguards are named.
  - Harness README: the `ai-drafts/` row.
  - GUIDE: "approved by the supervisor".
  - `.gitignore`: `ai-drafts/work/`.

## Follow-up: owner's audit and fixes A–C (2026-11-17)
The owner's audit found three weaknesses: Claude's labels were readable in the tree, the check trusted stored values, and the dataset did not keep Claude's labels per draft. All three are fixed below; nothing in the human set or the other sets changed.
- **A · Stricter dataset check** (`checkSetAiReviewed`, used by `check` and `freeze`). Every rule is recomputed from the stored reviews:
  - whether each draft is settled (both kept with the same labels, or resolved), and the stored flag must match;
  - the agreement and kappa, compared with the recorded values;
  - the kept / edited / rejected counts;
  - the Claude-vs-human agreement.

  It also requires:
  - every draft of `drafts.json` exactly once across `cases` and `rejected` (no missing id, no overlap);
  - the recorded sha256 of `drafts.json` to match the file, and each case's origin text to match its draft;
  - a kept draft's text to match its final decision;
  - both reviewers' confirmations.

  Without the drafts file the set cannot be verified (an error).
- **B · Claude's original labels kept:**
  - resolution refuses unless Claude's proposed labels are supplied and their sha256 matches the sealed commitment;
  - they are then stored on every draft (`claudeProposed`), kept and rejected;
  - `proposedLabels` records the commitment, the verified sha256 and `verified: true`;
  - rejected drafts also keep both reviewers' labels;
  - the check recomputes `claudeVsHuman` from `claudeProposed`.
- **C · Blindness, as far as it can go:**
  - `ai-drafts/claude/proposed-labels.json` and `claude/self-review.md` are removed from the tree. `drafts.json` now records `sealed`: path, the commit that holds them (`f3db779…`) and sha256 (`6493493e…` and `40de0ae4…`).
  - `eval.mjs unseal-proposed` restores both from git history into the git-ignored `ai-drafts/sealed/`. It runs only once both reviewers' confirmed sheets are imported, and only if the sha256 matches.
  - A label-free `self-review-summary.md` replaces the self-review for reviewers; a test checks that it names no capability.
  - Every review sheet starts with a `CONFIRM` row; import refuses a sheet without `confirmed` and stores both confirmations in the set (`reviewerConfirmations`).
  - **Limitation:** the labels were pushed before they were sealed, so they remain in git history. Sealing cannot erase them or technically prevent access. Blindness is not guaranteed; it rests on the recorded confirmations. This is said in the protocol, the reviewers' guide and the summary.
- **Line endings:** `.gitattributes` pins LF for `tests/fixtures/ai-review/*.json` too, because the fixture drafts commit to the fixture labels' sha256.
- **A bug found and fixed** by the new tests: the check crashed on a case without `origin`; it now reports it.

- **Local results after the follow-up (Windows):** unit **475 / 475** (+2); build 224.3 / 228 KiB; full e2e **660 / 660**, 0 flaky. Every evaluation set and lock file is byte-identical to `main`.

## What the people do next (not in this PR)
1. Anyone writing human v2 cases hands them in first.
2. Two reviewers each make a sheet (`ai-review-sheet`), confirm in its first row that they did not look up Claude's labels, and, alone, keep / edit / reject and label every draft.
3. After import, `unseal-proposed` restores Claude's labels (needed to resolve).
4. `import-ai-review`, resolve together, `resolve-ai-review`, `check`.
5. Commit `testset-ai-v3.json`, then `freeze` it in a separate commit. The agreement, kappa, kept / edited / rejected counts and Claude-vs-human agreement are then in that file and in the log of that commit.

## Different from the plan (and why)
- **Category hidden from reviewers.** A category such as `should-abstain` would give the answer away, so the review sheet shows the text only. The category stays in the drafts for coverage and reporting.
- **Kappa only on drafts neither reviewer rejected.** A rejected draft has no labels; counting it would turn a quality decision into label disagreement.
- **One combined resolution step** decides the final decision, text and labels together, as for the human set.

## Tests (`tests/evalHarness.test.js`, +10 after the follow-up; no new test file)
After the follow-up the Task 38b block has 10 tests: the repository drafts; the seal (the files are out of the tree, the commitment matches git history, the sealed proposals are complete with the coverage aim, the summary names no capability, the README states the limitation); the human set protected; the review sheet with its confirmation row; import (confirmations stored); refusals (an unconfirmed sheet, no seal, and the earlier ones); resolve (refused without or with modified labels; `claudeProposed` on every draft, rejected included); **tamper tests** (a stored settled flag, agreed labels without resolution, kappa, a missing draft, a duplicate id, counts, the Claude comparison, missing `claudeProposed`, an unverified seal, a missing confirmation, origin text, final text, the drafts hash, the labels commitment, no drafts file); origin cannot be dropped; and a command-line run (unseal refused before import, an unconfirmed import refused, freeze refused before resolution, a real unseal from git history matching its commitment, resolve refused without the labels, check, never into `testset-v2.json`). The list below is the first version.

- **Repository drafts:**
  - 40 drafts (20 / 20), the origin on every case, no labels inside;
  - `checkDrafts` 0 errors and 0 warnings against dev, v1, ai-v2 and human v2;
  - proposed coverage ≥ 3 positives and ≥ 1 per language for every capability;
  - the self-review names every draft.
- **Human set protected:**
  - `testset-v2.json` still empty and human;
  - no `testset-ai-v3.json` yet;
  - `import-v2` refuses a draft text written in a different letter case with extra spaces;
  - `check --v2` flags a draft text as a copy.
- **Review sheet:** text only; no category or label words.
- **Import (fixtures):** decision counts, kappa on 5 non-rejected drafts, only both-keep-same-labels settled, origin on every case, `disagreements.md` shows the decisions.
- **Refusals:** unknown decision, rejected with labels, edit without text, missing draft, one person twice.
- **Resolve:**
  - counts 4 kept / 1 edited / 1 rejected;
  - the rejected draft is kept apart;
  - the edit keeps the original;
  - Claude-vs-human exact-case agreement 0.8 (Claude proposed one extra label);
  - the result passes its check;
  - an unresolved draft is refused.
- **Origin cannot be dropped:** the AI set fails `check --v2`; without its origin it fails its own check.
- **Command line on a copy:** sheet → import → resolve → check; `import-ai-review` into `testset-v2.json` is refused and the file's sha256 is unchanged.
- **Fixtures** (`tests/fixtures/ai-review/`) are clearly fake ("Fixture draft aid-en-01: placeholder text, not a real description.").

## Results
**Windows** (before any change on `71962cb`): unit 465 / 465.
- After the change: unit **473 / 473** (44 files; +8); build 224.3 / 228 KiB (unchanged: nothing in the app changed).
- `testset-v2.json`, `testset.json`, `testset-ai-v2.json`, `dev-set.json`, their locks and the 38a fixtures are byte-identical.
- Full e2e: **660 / 660** (0 failed, 0 flaky; the app is unchanged).

**GitHub CI** (Linux, every step of `ci.yml`):
- Run 43972515763 on `f3db779`: superseded by the `2becfc8` push before it was used.
- **Run 43972599805 on `2becfc8`:**
  - Unit **473 / 473** (+8).
  - E2E **660 / 660**, 0 on retry.
  - Visual **96 / 96**.
  - Only `test:report --check-committed` failed, as expected (the page claimed 465 unit tests). `public/tests.html` was regenerated from this run's reports with `2becfc8` checked out (clean tree).
- Run 43975706023 on `6ea23c4`: success.
- **Run 43982829479 on `0e12aef` (fixes A–C):**
  - Unit **475 / 475** (+2).
  - E2E **660 / 660**.
  - Visual **96 / 96**.
  - `test:report --check-committed` failed, as expected (the page claimed 473 unit tests).
  - Every artifact upload failed: the account's Actions storage quota (0.5 GB, Free plan) was full. So this run's reports could not be downloaded for the page. The owner approved deleting 285 superseded artifacts on 2026-11-17; all `test-results-page` artifacts and this PR's artifacts were kept.

**Linux, local** (`mcr.microsoft.com/playwright:v1.63.0-noble`, a full `git clone` checked out at `0e12aef`, clean tree, `CI=true`, the steps of `ci.yml` in order; as in Task 20):
- Unit **475 / 475** (44 files); build 224.3 / 228 KiB; e2e **660 / 660**, 0 on retry. Visual **96 / 96** in the two earlier runs of the same commit.
- `public/tests.html` generated by `npm run test:report` from that run's `reports/` with `0e12aef` checked out on Windows: commit `0e12aef`, not dirty, 475 unit and 660 browser tests. The Task 17 spec passes on it (12 / 12, Windows).
- Note: `git archive` (as in Task 20) is not enough here. Two seal tests read Claude's sealed labels from git history, so they need a full clone, as CI has (`fetch-depth: 0`).

**Task 38a post-merge CI** (run 43969035462, push on `71962cb`): success: unit 465 / 465, browser 660 / 660 (0 on retry), visual 96 / 96.

## How to undo
- **Not merged yet:** close the PR.
- **After merging:** `git revert -m 1 <merge commit>`. If reviewers already built `testset-ai-v3.json`, keep that file; it records its own origin and does not affect the human set.
