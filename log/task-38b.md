# Task 38b: Claude-drafted test cases, kept apart and reviewed blind by two people

- **Date:** 2026-11-17
- **Branch:** `ai/v2-ai-drafts`, created from `main` at `71962cb` (Task 38a, PR #40, merged). Worktree `C:\Users\Nazeh\Desktop\KAMIN-t38b`.
- **Commits:** the drafts, Claude's proposed labels and self-review, the review commands, the safeguards, tests and docs; Task 38a's merge recorded in `log/task-38.md` and `log/README.md`. Then the page-and-log commit.
- **PR:** see `log/README.md`.
- **Approval:** the supervisor approved Claude generating, reviewing and evaluating test cases, the AI-generated and diagnostic approach, and the minimum of 3 positive cases per capability (reported by the project owner on 2026-11-16 and 2026-11-17). The "pending" notes 38a had put on the 3-positive-cases rule are replaced by that approval in the protocol, the GUIDE, the README, the quota sheet, the `coverage` report and the code.

## Why
The human set (`testset-v2.json`) takes people time. The approved plan adds a second, clearly separate source: cases drafted by Claude, each kept, edited or rejected and labelled by two people who do not see Claude's labels. Its result is reported next to the human-only result, never as it.

## What is in this PR
- **`eval/project-suggest/ai-drafts/drafts.json`**: 40 drafts, 20 Arabic and 20 English, FCIT computing work only.
  - **Text only.** Each case carries `id` (`aid-ar-NN` / `aid-en-NN`), `lang`, `category`, `writtenBy: "ai"`, `model: "claude-opus-5-5"`.
  - **Categories:** direct 5 ar / 7 en; synonym 4 / 4; tech-name 3 / 3; multi 3 / 3; should-abstain 3 / 3; dialect 2 (ar).
  - **Should-abstain drafts:** meetings and attendance only; non-computing volunteering; an intention; course names only; tool names only.
  - **`generation`:** records the model, the date and the method, including what was not opened while drafting (the lexicon term lists, the v1 and dev texts) and what this session had seen (one ai-v2 case and the evaluation code).
- **`ai-drafts/claude/proposed-labels.json`**: Claude's proposed labels, with a reason and an ambiguity note per draft. Kept out of the drafts and out of the reviewers' sheets. It is used only after resolution, to compare Claude's labels with the final human labels.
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

## What the people do next (not in this PR)
1. Anyone writing human v2 cases hands them in first.
2. Two reviewers each make a sheet (`ai-review-sheet`) and, alone, keep / edit / reject and label every draft, without opening `claude/`.
3. `import-ai-review`, resolve together, `resolve-ai-review`, `check`.
4. Commit `testset-ai-v3.json`, then `freeze` it in a separate commit. The agreement, kappa, kept / edited / rejected counts and Claude-vs-human agreement are then in that file and in the log of that commit.

## Different from the plan (and why)
- **Category hidden from reviewers.** A category such as `should-abstain` would give the answer away, so the review sheet shows the text only. The category stays in the drafts for coverage and reporting.
- **Kappa only on drafts neither reviewer rejected.** A rejected draft has no labels; counting it would turn a quality decision into label disagreement.
- **One combined resolution step** decides the final decision, text and labels together, as for the human set.

## Tests (`tests/evalHarness.test.js`, +8; no new test file)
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

**GitHub CI** (Linux): see below.

## How to undo
- **Not merged yet:** close the PR.
- **After merging:** `git revert -m 1 <merge commit>`. If reviewers already built `testset-ai-v3.json`, keep that file; it records its own origin and does not affect the human set.
