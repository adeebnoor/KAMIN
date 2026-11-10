# Competency questions (Task 01, step 6)

`cq01..cq10*.rq` are copied unchanged from the project library
`kamin/competency-questions/queries/`.

`tests/competencyQuestions.test.js` runs every `cqNN*.rq` file here with Oxigraph against
`buildWorkspaceDataset('demo')` and checks it against `expected.json`. All ten must be present.

`expected.json` has one entry per file name:

- `rows`: exact row count. `minRows`: at least this many.
- `contains` / `excludes`: per SPARQL variable, values that must / must not appear.
- `ask`: expected boolean for an ASK query.

Results pass through the workspace's 100-row display cap (`QUERY_ROW_LIMIT`), so checks on
large results (cq02, cq10) use `minRows` and `contains`; exact checks on a single relation
live in the chain tests at the top of `competencyQuestions.test.js`.
