# Claude-drafted cases: how to review them · مسودات Claude: طريقة مراجعتها

`drafts.json` holds 40 test cases (20 Arabic, 20 English) **written by Claude** (`claude-opus-5-5`, 2026-11-17), with the supervisor's approval. They are **not** part of the human test set `testset-v2.json` and never will be. Two human reviewers decide what happens to each draft and label it; the result is a separate set, `testset-ai-v3.json`, always reported separately from the human-only result and marked with its origin.

يحتوي `drafts.json` على ٤٠ حالة اختبار (٢٠ عربية و٢٠ إنجليزية) **كتبها Claude** بموافقة المشرف. **ليست** جزءًا من مجموعة الاختبار البشرية `testset-v2.json` ولن تكون. يقرر مراجعان بشريان مصير كل مسودة ويصنّفانها، وتكون النتيجة مجموعة منفصلة `testset-ai-v3.json` تُعرض نتيجتها دائمًا منفصلة عن نتيجة المجموعة البشرية ومعها مصدرها.

## Rules · القواعد

1. **Do not open `claude/`** (Claude's proposed labels and its self-review) until your own sheet is handed in. Your labels must be your own. · **لا تفتح مجلد `claude/`** حتى تسلّم ورقتك.
2. **Label alone.** Do not look at the other reviewer's sheet or discuss until both sheets are handed in. · **صنّف وحدك**، ولا تناقش قبل تسليم الورقتين.
3. **Write the human set first.** If you also write cases for `testset-v2.json`, hand those in **before** reading these drafts, so the drafts do not shape what you write. Never copy or rephrase a draft into the human set (the kit refuses it). · **اكتب حالات المجموعة البشرية أولًا** قبل قراءة هذه المسودات، ولا تنقل مسودة إليها.
4. Nobody runs any method on the drafts before the reviewed set is frozen. · لا يشغّل أحد أي طريقة على المسودات قبل التجميد.
5. The capabilities and what they mean are in [`../v2-kit/GUIDE.md`](../v2-kit/GUIDE.md), section 3. Label a capability only when the text shows the work was done. · معاني القدرات في الدليل، القسم ٣.

## Your decision for each draft · قرارك لكل مسودة

| decision | when | متى |
|---|---|---|
| `keep` | it reads like real FCIT student work and is clear | يشبه عمل طالب حقيقي في كلية الحاسبات وواضح |
| `edit` | the idea is good but a word or sentence is unnatural, unclear, or gives the answer away (e.g. a "synonym" case that still uses the usual keyword); write the whole corrected text in `edited_text` | الفكرة جيدة لكن فيها كلمة أو جملة غير طبيعية أو غامضة أو تكشف الإجابة؛ اكتب النص المصحح كاملًا في `edited_text` |
| `reject` | unrealistic, ambiguous beyond repair, not FCIT work where it should be, or a near copy of another case; leave its capability columns empty and say why in `note` | غير واقعي أو غامض لا يصلح، أو قريب جدًا من حالة أخرى؛ اترك القدرات فارغة واكتب السبب |

For `keep` and `edit`, put `1` under each capability the (edited) text shows; leave the rest empty. A draft may have none.

## Steps · الخطوات

Keep sheets in `eval/project-suggest/ai-drafts/work/` (git-ignored).

1. Each reviewer gets a blank sheet with the **id and text only** (no category, no proposed labels):
   `node eval/project-suggest/eval.mjs ai-review-sheet eval/project-suggest/ai-drafts/work/review-A.csv` (and `review-B.csv`)
2. Fill `decision`, `edited_text` (only for `edit`), the capability columns and `note`.
3. Import both sheets:
   `node eval/project-suggest/eval.mjs import-ai-review eval/project-suggest/ai-drafts/work/review-A.csv eval/project-suggest/ai-drafts/work/review-B.csv --reviewer-a "<role A>" --reviewer-b "<role B>"`
   This writes `testset-ai-v3.json`, each reviewer's decisions, Cohen's kappa on the drafts neither rejected, and `ai-drafts/disagreements.md`.
4. Resolve together every draft that was edited, rejected or labelled differently: copy a blank review sheet to `work/resolved.csv`, one row per such draft with the **final** decision, final text (for `edit`), final labels and the reason in `note`; then
   `node eval/project-suggest/eval.mjs resolve-ai-review eval/project-suggest/ai-drafts/work/resolved.csv`
   Rejected drafts move to `rejected` (kept for traceability, never evaluated). The counts of kept, edited and rejected drafts are recorded, and only now are Claude's proposed labels compared with your final labels (`claudeVsHuman`).
5. `node eval/project-suggest/eval.mjs check eval/project-suggest/testset-ai-v3.json`, commit, then `freeze` in a separate commit.

## Files · الملفات

| File | What it is |
|---|---|
| `drafts.json` | the 40 drafts: id, language, category, text, `writtenBy: "ai"`, model; generation method and approval in `generation` |
| `claude/proposed-labels.json` | Claude's proposed labels, a reason and an ambiguity note per draft (**do not open before handing in**) |
| `claude/self-review.md` | Claude's review of its drafts: code checks, balance, coverage, wording variety, changes made, what to watch (**do not open before handing in**) |
| `disagreements.md` | written by `import-ai-review` / `resolve-ai-review` |
| `work/` | your sheets (git-ignored) |

`node eval/project-suggest/eval.mjs check-drafts` re-runs the mechanical checks on the drafts.
