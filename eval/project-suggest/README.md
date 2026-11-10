# Project-suggestion evaluation harness

Measures the "project description → capability suggestion" assistant with the same modules
and pinned model files the browser uses. Local only: no external APIs and no network calls.
The full method, metric definitions and rules are in [`docs/EVALUATION_PROTOCOL.md`](../../docs/EVALUATION_PROTOCOL.md).

| File | What it is |
|---|---|
| `eval.mjs` | `check`, `freeze`, `tune`, `run` (methods `lexicon`, `embedding`, `improved`, `all`) |
| `lib.mjs` | scoring rules, set checks, agreement (Cohen's kappa), CSV/Markdown output |
| `methods.mjs` | `lexicon` = `src/ai/projectSuggest.js`; `embedding` = pinned local MiniLM vs. capability label + description (`nazeh-embed-sentence-v1`); `improved` = Task 08 |
| `skill-descriptions.json` | short AR/EN description per capability, used by the embedding method |
| `dev-set.json` | development set — the only set used for tuning |
| `testset.json` + `testset.lock.json` | v1 test set (40 cases), frozen |
| `testset-v2.json` | v2 test set — human-written, two reviewers; being collected |
| `testset-ai-v2.json` + lock | interim AI-written set (Task 08), frozen before the improved method; preliminary only |
| `config.json` | embedding threshold and the set it was tuned on |
| `results/` | `<date>-<set>-<method>.json/.csv/.md`; `2026-10-25-original/` = the first measurement (outside the repo), kept for comparison |

```bash
npm run eval:suggest                                   # lexicon on the frozen v1 set
npm run eval:compare                                   # comparison report on the frozen sets
node eval/project-suggest/eval.mjs run eval/project-suggest/testset.json --method all
node eval/project-suggest/eval.mjs check eval/project-suggest/testset-v2.json
node eval/project-suggest/eval.mjs tune eval/project-suggest/dev-set.json   # refused on a frozen set
node eval/project-suggest/eval.mjs freeze eval/project-suggest/testset-v2.json
```

The embedding method needs the pinned model in `.model-cache/` (filled once by `npm run build`
through `scripts/prepare-semantic.mjs`); the harness checks its sha256 before loading it.

## Writing `testset-v2.json` (people only)

Each case:

```json
{
  "id": "ar-001",
  "lang": "ar",
  "category": "direct | synonym | dialect | should-abstain | mixed",
  "writtenBy": "human",
  "author": "initials or pseudonym of the writer",
  "text": "the project description, written by a person",
  "labels": { "reviewerA": ["database"], "reviewerB": ["database"], "agreed": ["database"], "adjudication": "only when A and B differ" },
  "expected": ["database"]
}
```

`check --v2` requires: at least 20 Arabic and 20 English cases; at least 2 synonym and 2
should-abstain cases per language and 2 Arabic dialect cases; two different reviewers; `expected`
equal to `labels.agreed`; an adjudication note wherever A and B differ; no text repeated from the
development or v1 set; and the agreement block (`observed`, `kappa`) copied from `check` output.
Capability ids: `testing db-operations web-development systems-analysis requirements software
database project statistics cyber ai-work`.
