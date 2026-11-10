import { describe, it, expect } from 'vitest'
import { mkdtempSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { assertLockMatches, assertNotFrozen, agreement, fileSha256, checkSet, checkSetV2, isSupported, lockPathFor, score, toCsv, toMarkdown } from '../eval/project-suggest/lib.mjs'
import { lexicon } from '../eval/project-suggest/methods.mjs'
import { evaluateSuggestions } from '../src/ai/projectSuggest.js'

// Task 07 · the evaluation harness enforces its rules and never calls an outside service.
const tempSet = (cases, { frozen = false } = {}) => {
  const dir = mkdtempSync(path.join(tmpdir(), 'kamin-eval-'))
  const file = path.join(dir, 'testset.json')
  writeFileSync(file, JSON.stringify(cases))
  if (frozen) writeFileSync(lockPathFor(file), JSON.stringify({ file: 'testset.json', sha256: 'will-be-replaced' }))
  return { dir, file }
}
const freezeFor = file => writeFileSync(lockPathFor(file), JSON.stringify({ file: path.basename(file), sha256: fileSha256(file), frozenAt: '2026-11-10' }))

describe('frozen sets', () => {
  it('refuses tuning on a frozen set, in the library and from the command line', () => {
    const { file } = tempSet([{ id: 'x', lang: 'en', text: 'Wrote SQL queries.', expected: ['database'] }], { frozen: true })
    expect(() => assertNotFrozen(file)).toThrow(/REFUSED: testset\.json is frozen/)
    const cli = spawnSync(process.execPath, ['eval/project-suggest/eval.mjs', 'tune', file], { encoding: 'utf8' })
    expect(cli.status).toBe(1)
    expect(cli.stderr).toMatch(/REFUSED/)
  })

  it('refuses to run a frozen set whose sha256 changed', () => {
    const { file } = tempSet([{ id: 'x', lang: 'en', text: 'Wrote SQL queries.', expected: ['database'] }])
    freezeFor(file)
    expect(() => assertLockMatches(file)).not.toThrow()
    writeFileSync(file, JSON.stringify([{ id: 'x', lang: 'en', text: 'Wrote SQL queries!', expected: ['database'] }]))
    expect(() => assertLockMatches(file)).toThrow(/changed after it was frozen/)
  })
})

describe('repository sets', () => {
  it('the v1 test set is the frozen 40-case set (sha256 f63fc3b1…186e) and tuning used the development set only', () => {
    const lock = assertLockMatches('eval/project-suggest/testset.json')
    expect(lock.sha256).toBe('f63fc3b1dc54c03479d92fa155ff95d08384229e61a5841c59e8d2947f99186e')
    expect(lock.cases).toBe(40)
    const config = JSON.parse(readFileSync('eval/project-suggest/config.json', 'utf8')).embedding
    expect(config).toMatchObject({ threshold: 0.52, tunedOn: 'dev-set.json', tunedOnSha256: fileSha256('eval/project-suggest/dev-set.json') })
    expect(config.tunedOnSha256).not.toBe(lock.sha256)
    expect(() => assertNotFrozen('eval/project-suggest/testset.json')).toThrow(/REFUSED/)
    expect(() => assertNotFrozen('eval/project-suggest/dev-set.json')).not.toThrow()
  })
})

describe('scoring rules', () => {
  const cases = [
    { id: 'a', lang: 'en', text: 'Wrote SQL queries. Planned milestones.', expected: ['database'] },
    { id: 'b', lang: 'en', text: 'Organised the college trip.', expected: [] },
    { id: 'c', lang: 'ar', text: 'كتبتُ استعلامات على قاعدة البيانات.', expected: ['database'] },
  ]
  it('counts a suggestion without verbatim supporting text as an error, even when the label is right', () => {
    const predictions = new Map([
      ['a', { suggestions: [{ skillId: 'database', support: 'Wrote SQL queries.' }, { skillId: 'project', support: 'Planned milestones.' }] }],
      ['b', { suggestions: [] }],
      ['c', { suggestions: [{ skillId: 'database', support: 'استخدمت قواعد البيانات' }] }],
    ])
    const { metrics, rows } = score(cases, predictions)
    expect(rows[0]).toMatchObject({ tp: 1, fp: 1, fn: 0, unsupported: 0 })
    expect(rows[2]).toMatchObject({ tp: 0, fp: 1, fn: 1, unsupported: 1 })
    expect(metrics.ar).toMatchObject({ tp: 0, fp: 1, fn: 1, unsupported: 1, precision: 0, recall: 0 })
    expect(metrics.all.unsupported).toBe(1)
  })

  it('reports correct abstentions separately and never counts them in precision or recall', () => {
    const { metrics, rows } = score(cases, new Map([['a', { suggestions: [] }], ['b', { suggestions: [] }], ['c', { suggestions: [] }]]))
    expect(rows[1]).toMatchObject({ abstained: true, correctAbstention: true })
    expect(rows[0]).toMatchObject({ wrongAbstention: true })
    expect(metrics.en).toMatchObject({ correctAbstentions: 1, shouldAbstainCases: 1, wrongAbstentions: 1, tp: 0, fp: 0, precision: null, recall: 0 })
    expect(toCsv(rows).split('\n')[0]).toContain('correct_abstention')
  })

  it('treats Arabic orthographic variants as the same words, but not a paraphrase', () => {
    expect(isSupported('كتبتُ استعلامات على قاعدة البيانات.', 'كتبت استعلامات على قاعدة البيانات.')).toBe(true)
    expect(isSupported('أنشأت جداول الإحصاء.', 'انشات جداول الاحصاء.')).toBe(true)
    expect(isSupported('Wrote   SQL\nqueries.', 'Wrote SQL queries.')).toBe(true)
    expect(isSupported('Wrote SQL queries.', 'Wrote database queries.')).toBe(false)
    expect(isSupported('Wrote SQL queries.', '')).toBe(false)
  })

  it('the lexicon method through the harness reproduces the engine’s own evaluation, deterministically', async () => {
    const labelled = JSON.parse(readFileSync('tests/fixtures/project-suggest-labelled.json', 'utf8'))
    const predict = async () => new Map(await Promise.all(labelled.map(async c => [c.id, await lexicon.predict(c.text)])))
    const first = score(labelled, await predict()).metrics, second = score(labelled, await predict()).metrics
    expect(second).toEqual(first)
    const engine = evaluateSuggestions(labelled)
    for (const lang of ['ar', 'en']) {
      expect(first[lang].precision).toBeCloseTo(engine[lang].precision, 10)
      expect(first[lang].recall).toBeCloseTo(engine[lang].recall, 10)
    }
    const md = toMarkdown({ meta: { method: 'lexicon', set: 'x.json', harness: 'h', methodVersion: 'v', commit: 'c', setSha256: 's', frozen: false, threshold: null, date: 'd' }, metrics: first })
    expect(md).toContain('| Arabic | 12 |')
  })
})

describe('test-set checks', () => {
  it('v1 check catches unknown capabilities and duplicates', () => {
    const { errors } = checkSet([{ id: 'a', lang: 'en', text: 'x yz', expected: ['nope'] }, { id: 'a', lang: 'fr', text: 'x yz', expected: [] }])
    expect(errors.join(' ')).toMatch(/unknown capability "nope"/)
    expect(errors.join(' ')).toMatch(/duplicate id/)
    expect(errors.join(' ')).toMatch(/lang must be ar or en/)
  })

  it('agreement: Cohen’s kappa on case × capability decisions', () => {
    const perfect = agreement([{ labels: { reviewerA: ['database'], reviewerB: ['database'] } }, { labels: { reviewerA: [], reviewerB: [] } }])
    expect(perfect.observed).toBe(1)
    expect(perfect.kappa).toBe(1)
    const split = agreement([{ labels: { reviewerA: ['database'], reviewerB: ['statistics'] } }])
    expect(split.exactCaseAgreement).toBe(0)
    expect(split.kappa).toBeLessThan(0.1)
  })

  it('v2 check requires human-written texts, two reviewers, enough Arabic/English, synonym, dialect and should-abstain cases, and recorded agreement', () => {
    const set = JSON.parse(readFileSync('eval/project-suggest/testset-v2.json', 'utf8'))
    expect(set).toMatchObject({ version: 'testset-v2', writtenBy: 'human', cases: [] })
    const { errors } = checkSetV2({ meta: set, cases: set.cases })
    const all = errors.join('\n')
    for (const needed of ['two different reviewers', 'ar has 0 cases', 'en has 0 cases', 'synonym', 'should-abstain', 'dialect', 'agreement must be recorded']) expect(all).toContain(needed)
    const bad = checkSetV2({ meta: { writtenBy: 'human', reviewers: { A: 'r1', B: 'r2' }, agreement: { observed: 1, kappa: 1 } }, cases: [
      { id: 'e1', lang: 'en', category: 'should-abstain', writtenBy: 'ai', author: 'x', text: 'Organised the trip.', labels: { reviewerA: ['project'], reviewerB: [], agreed: ['project'] }, expected: ['project'] },
    ] }, { otherTexts: ['Organised the trip.'] })
    const message = bad.errors.join('\n')
    expect(message).toContain('writtenBy must be "human"')
    expect(message).toContain('reviewers disagree; record labels.adjudication')
    expect(message).toContain('should-abstain case must have expected []')
    expect(message).toContain('also appears in the development or v1 set')
  })
})

describe('no outside network', () => {
  const files = dir => readdirSync(dir).flatMap(name => { const p = path.join(dir, name); return statSync(p).isDirectory() ? (name === 'results' ? [] : files(p)) : [p] })
  it('eval/ contains no external API endpoints, keys or fetch calls', () => {
    for (const file of files('eval')) {
      const text = readFileSync(file, 'utf8')
      for (const banned of ['api.openai.com', 'generativelanguage', 'x-goog-api-key', 'LLM_PRICES', 'geminiSuggest', 'fetch(']) expect(text, `${file} contains ${banned}`).not.toContain(banned)
      expect(text, `${file} contains a URL`).not.toMatch(/https?:\/\//)
    }
  })
})
