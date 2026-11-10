// Task 07 · evaluation harness for "project description → capability suggestion".
// Pure helpers shared by eval.mjs and tests/evalHarness.test.js. Node-only, for measurement;
// nothing in the product imports this folder. No network access of any kind.
import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { skills } from '../../src/data.js'

export const HARNESS_VERSION = 'kamin-eval-project-suggest-v1'
export const CAPABILITY_IDS = Object.keys(skills)
export const LANGS = ['ar', 'en']

export const sha256 = bytes => createHash('sha256').update(bytes).digest('hex')
export const fileSha256 = file => sha256(readFileSync(file))
export const lockPathFor = file => path.join(path.dirname(file), `${path.basename(file, '.json')}.lock.json`)
export const readLock = file => existsSync(lockPathFor(file)) ? JSON.parse(readFileSync(lockPathFor(file), 'utf8')) : null
export const loadSet = file => {
  const raw = JSON.parse(readFileSync(file, 'utf8'))
  return { meta: Array.isArray(raw) ? {} : raw, cases: Array.isArray(raw) ? raw : raw.cases || [] }
}

// Rule: a frozen set can never be used for tuning.
export function assertNotFrozen(file) {
  if (readLock(file)) throw new Error(`REFUSED: ${path.basename(file)} is frozen (${path.basename(lockPathFor(file))}); tune on the development set only.`)
}
// Rule: a frozen set must not have changed since it was frozen.
export function assertLockMatches(file) {
  const lock = readLock(file)
  if (!lock) return null
  const actual = fileSha256(file)
  if (actual !== lock.sha256) throw new Error(`REFUSED: ${path.basename(file)} changed after it was frozen (expected sha256 ${lock.sha256}, found ${actual}).`)
  return lock
}

// Rule: a suggestion is supported only if its supporting text appears verbatim in the
// description. Comparison ignores only whitespace runs and Arabic orthographic variants that do
// not change a word (diacritics, tatweel, hamza forms of alef, final ya/alef maqsura) — the same
// normalisation the engine applies before quoting. Any other difference is an error.
export const orthographic = text => String(text ?? '').replace(/[ً-ْـ]/g, '').replace(/[إأآ]/g, 'ا').replace(/ى/g, 'ي')
const squash = text => orthographic(text).replace(/\s+/g, ' ').trim()
export function isSupported(description, support) {
  const quote = squash(support)
  return quote.length >= 3 && squash(description).includes(quote)
}

const ratio = (a, b) => b ? a / b : null
const emptyBucket = () => ({ cases: 0, tp: 0, fp: 0, fn: 0, unsupported: 0, abstained: 0, correctAbstentions: 0, wrongAbstentions: 0, falseAlarmCases: 0, shouldAbstainCases: 0 })

/**
 * Score predictions against expected labels.
 * @param {Array<{id,lang,text,expected:string[]}>} cases
 * @param {Map<string,{suggestions:Array<{skillId,support}>}>} predictions keyed by case id
 */
export function score(cases, predictions) {
  const buckets = { ar: emptyBucket(), en: emptyBucket(), all: emptyBucket() }
  const rows = []
  for (const item of cases) {
    const prediction = predictions.get(item.id) || { suggestions: [] }
    const expected = new Set(item.expected || [])
    const seen = new Set()
    let tp = 0, fp = 0, unsupported = 0
    const details = []
    for (const s of prediction.suggestions || []) {
      if (seen.has(s.skillId)) continue
      seen.add(s.skillId)
      const supported = isSupported(item.text, s.support)
      if (!supported) unsupported++
      if (supported && expected.has(s.skillId)) tp++
      else fp++
      details.push({ skillId: s.skillId, supported, correct: supported && expected.has(s.skillId) })
    }
    const fn = [...expected].filter(id => !details.some(d => d.correct && d.skillId === id)).length
    const abstained = seen.size === 0
    const row = { id: item.id, lang: item.lang, expected: [...expected], predicted: details, tp, fp, fn, unsupported, abstained,
      correctAbstention: abstained && expected.size === 0, wrongAbstention: abstained && expected.size > 0, falseAlarm: !abstained && expected.size === 0 }
    rows.push(row)
    for (const bucket of [buckets[item.lang], buckets.all]) {
      if (!bucket) continue
      bucket.cases++; bucket.tp += tp; bucket.fp += fp; bucket.fn += fn; bucket.unsupported += unsupported
      if (abstained) bucket.abstained++
      if (row.correctAbstention) bucket.correctAbstentions++
      if (row.wrongAbstention) bucket.wrongAbstentions++
      if (row.falseAlarm) bucket.falseAlarmCases++
      if (expected.size === 0) bucket.shouldAbstainCases++
    }
  }
  const summarise = b => {
    const precision = ratio(b.tp, b.tp + b.fp), recall = ratio(b.tp, b.tp + b.fn)
    return { ...b, precision, recall, f1: precision != null && recall != null && precision + recall ? 2 * precision * recall / (precision + recall) : null }
  }
  return { metrics: { ar: summarise(buckets.ar), en: summarise(buckets.en), all: summarise(buckets.all) }, rows }
}

const csvCell = value => { const text = Array.isArray(value) ? value.join(' ') : String(value ?? ''); return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text }
export function toCsv(rows) {
  const header = ['id', 'lang', 'expected', 'predicted', 'unsupported_ids', 'tp', 'fp', 'fn', 'unsupported', 'abstained', 'correct_abstention', 'wrong_abstention', 'false_alarm']
  const lines = rows.map(r => [r.id, r.lang, r.expected, r.predicted.map(p => p.skillId), r.predicted.filter(p => !p.supported).map(p => p.skillId), r.tp, r.fp, r.fn, r.unsupported, r.abstained, r.correctAbstention, r.wrongAbstention, r.falseAlarm].map(csvCell).join(','))
  return [header.join(','), ...lines].join('\n') + '\n'
}

const pct = v => v == null ? 'n/a' : `${(v * 100).toFixed(1)}%`
export function toMarkdown(result) {
  const { meta, metrics } = result
  const row = (name, m) => `| ${name} | ${m.cases} | ${pct(m.precision)} | ${pct(m.recall)} | ${pct(m.f1)} | ${m.tp} | ${m.fp} | ${m.fn} | ${m.unsupported} | ${m.correctAbstentions}/${m.shouldAbstainCases} | ${m.wrongAbstentions} | ${m.falseAlarmCases} |`
  return [
    `# Evaluation — ${meta.method} on ${meta.set}`,
    '',
    `- Harness: \`${meta.harness}\` · method version: \`${meta.methodVersion}\``,
    `- Commit: \`${meta.commit}\``,
    `- Set: \`${meta.set}\` · sha256 \`${meta.setSha256}\` · ${meta.frozen ? `frozen ${meta.frozenAt}` : '**not frozen**'}`,
    `- Threshold: ${meta.threshold == null ? 'n/a (rule-based)' : `${meta.threshold} (tuned on \`${meta.tunedOn}\`, sha256 \`${meta.tunedOnSha256}\`)`}`,
    `- Date: ${meta.date}`,
    '',
    '| Language | Cases | Precision | Recall | F1 | TP | FP | FN | Unsupported | Correct abstentions | Wrong abstentions | False-alarm cases |',
    '|---|---|---|---|---|---|---|---|---|---|---|---|',
    row('Arabic', metrics.ar), row('English', metrics.en), row('All', metrics.all),
    '',
    'An unsupported suggestion (supporting text not verbatim in the description) is counted as a false positive.',
    'Correct abstentions are reported separately and never add to precision or recall.',
    '',
  ].join('\n')
}

// ---- test-set checks -------------------------------------------------------------------------
const knownId = id => CAPABILITY_IDS.includes(id)
const sameSet = (a, b) => a.length === b.length && a.every(x => b.includes(x))

// v1 structure: [{id, lang, text, expected[]}] (or {cases:[...]}).
export function checkSet(cases) {
  const errors = [], ids = new Set(), texts = new Set()
  for (const [i, c] of cases.entries()) {
    const where = c?.id || `#${i}`
    if (!c?.id || ids.has(c.id)) errors.push(`${where}: missing or duplicate id`)
    ids.add(c?.id)
    if (!LANGS.includes(c?.lang)) errors.push(`${where}: lang must be ar or en`)
    if (typeof c?.text !== 'string' || c.text.trim().length < 3) errors.push(`${where}: text missing`)
    else if (texts.has(c.text.trim())) errors.push(`${where}: duplicate text`)
    else texts.add(c.text.trim())
    if (!Array.isArray(c?.expected)) errors.push(`${where}: expected must be an array`)
    else for (const id of c.expected) if (!knownId(id)) errors.push(`${where}: unknown capability "${id}"`)
  }
  return { errors, counts: Object.fromEntries(LANGS.map(l => [l, cases.filter(c => c?.lang === l).length])) }
}

// Inter-rater agreement on the binary decision (case × capability) between reviewers A and B.
export function agreement(cases) {
  let both = 0, onlyA = 0, onlyB = 0, neither = 0, exactCases = 0
  for (const c of cases) {
    const a = c.labels?.reviewerA || [], b = c.labels?.reviewerB || []
    if (sameSet(a, b)) exactCases++
    for (const id of CAPABILITY_IDS) {
      const x = a.includes(id), y = b.includes(id)
      if (x && y) both++; else if (x) onlyA++; else if (y) onlyB++; else neither++
    }
  }
  const n = both + onlyA + onlyB + neither
  const observed = n ? (both + neither) / n : null
  const expectedAgreement = n ? (((both + onlyA) / n) * ((both + onlyB) / n)) + (((neither + onlyB) / n) * ((neither + onlyA) / n)) : null
  const kappa = n && expectedAgreement !== 1 ? (observed - expectedAgreement) / (1 - expectedAgreement) : null
  return { decisions: n, observed, kappa, exactCaseAgreement: cases.length ? exactCases / cases.length : null }
}

export const V2_RULES = Object.freeze({ minPerLanguage: 20, minSynonymPerLanguage: 2, minDialectArabic: 2, minShouldAbstainPerLanguage: 2, categories: ['direct', 'synonym', 'dialect', 'should-abstain', 'mixed'] })

// v2: human-written texts, two reviewers, agreed labels, agreement recorded, separated from dev.
export function checkSetV2(set, { otherTexts = [] } = {}) {
  const { meta, cases } = set
  const base = checkSet(cases)
  const errors = [...base.errors]
  if (meta.writtenBy !== 'human') errors.push('set: writtenBy must be "human"')
  if (!meta.reviewers?.A || !meta.reviewers?.B || meta.reviewers.A === meta.reviewers.B) errors.push('set: two different reviewers (reviewers.A, reviewers.B) are required')
  const other = new Set(otherTexts.map(t => String(t).trim()))
  for (const c of cases) {
    const where = c?.id || '?'
    if (c?.writtenBy !== 'human') errors.push(`${where}: writtenBy must be "human"`)
    if (!c?.author) errors.push(`${where}: author is required`)
    if (!V2_RULES.categories.includes(c?.category)) errors.push(`${where}: category must be one of ${V2_RULES.categories.join(', ')}`)
    const l = c?.labels || {}
    for (const key of ['reviewerA', 'reviewerB', 'agreed']) {
      if (!Array.isArray(l[key])) errors.push(`${where}: labels.${key} must be an array`)
      else for (const id of l[key]) if (!knownId(id)) errors.push(`${where}: labels.${key} has unknown capability "${id}"`)
    }
    if (Array.isArray(l.agreed) && Array.isArray(c?.expected) && !sameSet(l.agreed, c.expected)) errors.push(`${where}: expected must equal labels.agreed`)
    if (Array.isArray(l.reviewerA) && Array.isArray(l.reviewerB) && !sameSet(l.reviewerA, l.reviewerB) && !l.adjudication) errors.push(`${where}: reviewers disagree; record labels.adjudication`)
    if (c?.category === 'should-abstain' && c?.expected?.length) errors.push(`${where}: a should-abstain case must have expected []`)
    if (c?.category === 'dialect' && c?.lang !== 'ar') errors.push(`${where}: dialect cases are Arabic`)
    if (other.has(String(c?.text || '').trim())) errors.push(`${where}: text also appears in the development or v1 set`)
  }
  const count = (lang, category) => cases.filter(c => c?.lang === lang && (!category || c.category === category)).length
  for (const lang of LANGS) {
    if (count(lang) < V2_RULES.minPerLanguage) errors.push(`set: ${lang} has ${count(lang)} cases, needs at least ${V2_RULES.minPerLanguage}`)
    if (count(lang, 'synonym') < V2_RULES.minSynonymPerLanguage) errors.push(`set: ${lang} needs at least ${V2_RULES.minSynonymPerLanguage} synonym cases`)
    if (count(lang, 'should-abstain') < V2_RULES.minShouldAbstainPerLanguage) errors.push(`set: ${lang} needs at least ${V2_RULES.minShouldAbstainPerLanguage} should-abstain cases`)
  }
  if (count('ar', 'dialect') < V2_RULES.minDialectArabic) errors.push(`set: needs at least ${V2_RULES.minDialectArabic} Arabic dialect cases`)
  const computed = agreement(cases)
  const recorded = meta.agreement
  if (!recorded) errors.push('set: agreement must be recorded (run check, copy the computed values into "agreement")')
  else if (cases.length && (Math.abs((recorded.kappa ?? -9) - (computed.kappa ?? -9)) > 0.001 || Math.abs((recorded.observed ?? -9) - (computed.observed ?? -9)) > 0.001)) errors.push(`set: recorded agreement (kappa ${recorded.kappa}) does not match the labels (kappa ${computed.kappa?.toFixed(3)})`)
  return { errors, counts: base.counts, agreement: computed }
}
