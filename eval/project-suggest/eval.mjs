#!/usr/bin/env node
// Task 07 · evaluation harness (local only). Commands:
//   check  <set.json> [--v2]           validate structure (v2: human-written, two reviewers, agreement)
//   freeze <set.json>                  write <set>.lock.json with the sha256; the set may never be tuned on
//   tune   <dev-set.json>              choose the embedding threshold on the development set only
//   run    <set.json> [--method lexicon|embedding|improved|all]
// Output of run: eval/project-suggest/results/<date>-<method>.{json,csv,md}
// No external APIs, no network calls: methods use the browser's own modules and the pinned
// local model files. See docs/EVALUATION_PROTOCOL.md.
import { execSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { HARNESS_VERSION, assertLockMatches, assertNotFrozen, checkSet, checkSetV2, fileSha256, loadSet, lockPathFor, readLock, score, toCsv, toMarkdown } from './lib.mjs'
import { embedding, improved, lexicon, pickAbove, sentenceScores } from './methods.mjs'

const HERE = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'))
const CONFIG = path.join(HERE, 'config.json')
const RESULTS = path.join(HERE, 'results')
const [command, file, ...rest] = process.argv.slice(2)
const flag = (name, fallback) => { const i = rest.indexOf(`--${name}`); return i >= 0 ? rest[i + 1] ?? true : fallback }
const today = () => flag('date', new Date().toISOString().slice(0, 10))
const config = () => existsSync(CONFIG) ? JSON.parse(readFileSync(CONFIG, 'utf8')) : {}
const commit = () => { try { const head = execSync('git rev-parse --short HEAD', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); const dirty = execSync('git status --porcelain -- src eval ":(exclude)eval/project-suggest/results"', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); return dirty ? `${head}-dirty` : head } catch { return 'unknown' } }
const fail = message => { console.error(message); process.exit(1) }

async function predictAll(method, cases) {
  const predictions = new Map()
  for (const c of cases) predictions.set(c.id, await method.predict(c.text))
  return predictions
}

let frozenLock = null
function methodFor(name) {
  if (name === 'lexicon') return lexicon
  if (name === 'embedding') {
    const c = config().embedding || {}
    if (frozenLock && c.tunedOnSha256 === frozenLock.sha256) throw new Error('REFUSED: the threshold was tuned on this test set itself.')
    return Object.assign(embedding({ threshold: c.threshold }), { tunedOn: c.tunedOn, tunedOnSha256: c.tunedOnSha256 }) }
  if (name === 'improved') return improved
  throw new Error(`Unknown method "${name}" (lexicon | embedding | improved | all)`)
}

async function run() {
  if (!file) fail('usage: eval.mjs run <set.json> [--method lexicon|embedding|improved|all]')
  const lock = assertLockMatches(file)
  frozenLock = lock
  const { cases } = loadSet(file)
  const check = checkSet(cases)
  if (check.errors.length) fail(`Set has structural errors:\n- ${check.errors.join('\n- ')}`)
  const names = flag('method', 'lexicon') === 'all' ? ['lexicon', 'embedding'] : [flag('method', 'lexicon')]
  mkdirSync(RESULTS, { recursive: true })
  for (const name of names) {
    const method = methodFor(name)
    const { metrics, rows } = score(cases, await predictAll(method, cases))
    const meta = { harness: HARNESS_VERSION, method: name, methodVersion: method.version, commit: commit(), set: path.basename(file), setSha256: fileSha256(file),
      frozen: !!lock, frozenAt: lock?.frozenAt || null, threshold: method.threshold ?? null, tunedOn: method.tunedOn || null, tunedOnSha256: method.tunedOnSha256 || null, date: today() }
    const result = { meta, metrics, rows }
    const base = path.join(RESULTS, `${meta.date}-${path.basename(file, '.json')}-${name}`)
    writeFileSync(`${base}.json`, JSON.stringify(result, null, 2) + '\n')
    writeFileSync(`${base}.csv`, toCsv(rows))
    writeFileSync(`${base}.md`, toMarkdown(result))
    const pct = v => v == null ? 'n/a' : `${(v * 100).toFixed(1)}%`
    for (const lang of ['ar', 'en', 'all']) {
      const m = metrics[lang]
      console.log(`${name.padEnd(9)} ${lang.padEnd(3)} cases=${m.cases} precision=${pct(m.precision)} recall=${pct(m.recall)} f1=${pct(m.f1)} unsupported=${m.unsupported} correct-abstentions=${m.correctAbstentions}/${m.shouldAbstainCases} wrong-abstentions=${m.wrongAbstentions}`)
    }
    console.log(`→ ${path.relative('.', base)}.{json,csv,md}`)
  }
}

async function tune() {
  if (!file) fail('usage: eval.mjs tune <dev-set.json>')
  assertNotFrozen(file)
  if (/testset/i.test(path.basename(file))) fail('REFUSED: tuning is allowed on the development set only.')
  const { cases } = loadSet(file)
  const scored = new Map()
  for (const c of cases) scored.set(c.id, await sentenceScores(c.text))
  let best = null
  for (let t = 20; t <= 80; t++) {
    const threshold = t / 100
    const { metrics } = score(cases, new Map(cases.map(c => [c.id, { suggestions: pickAbove(scored.get(c.id), threshold) }])))
    const macroF1 = (( metrics.ar.f1 ?? 0) + (metrics.en.f1 ?? 0)) / 2
    if (!best || macroF1 > best.macroF1) best = { threshold, macroF1 }
  }
  const next = { ...config(), embedding: { method: 'nazeh-embed-sentence-v1', threshold: best.threshold, tunedOn: path.basename(file), tunedOnSha256: fileSha256(file), objective: 'mean of per-language F1 (Arabic, English); first best threshold wins', sweep: '0.20–0.80 step 0.01', tunedAt: today(), devMacroF1: Number(best.macroF1.toFixed(4)) } }
  writeFileSync(CONFIG, JSON.stringify(next, null, 2) + '\n')
  console.log(`embedding threshold ${best.threshold} (dev mean F1 ${(best.macroF1 * 100).toFixed(1)}%) → ${path.relative('.', CONFIG)}`)
}

function freeze() {
  if (!file) fail('usage: eval.mjs freeze <set.json>')
  if (readLock(file)) fail(`${path.basename(file)} is already frozen; a frozen set is never edited or re-frozen.`)
  const set = loadSet(file)
  const check = rest.includes('--v2') || set.meta?.version === 'testset-v2' ? checkSetV2(set, { otherTexts: otherTexts(file) }) : checkSet(set.cases)
  if (check.errors.length) fail(`Cannot freeze: fix these first:\n- ${check.errors.join('\n- ')}`)
  const lock = { file: path.basename(file), sha256: fileSha256(file), frozenAt: today(), cases: set.cases.length, byLanguage: check.counts, harness: HARNESS_VERSION }
  writeFileSync(lockPathFor(file), JSON.stringify(lock, null, 2) + '\n')
  console.log(`frozen ${lock.file} sha256 ${lock.sha256} → ${path.relative('.', lockPathFor(file))}`)
}

// Texts of the development and v1 sets, which a v2 case must not repeat.
function otherTexts(file) {
  const out = []
  for (const name of ['dev-set.json', 'testset.json']) {
    const other = path.join(path.dirname(file), name)
    if (existsSync(other) && path.resolve(other) !== path.resolve(file)) out.push(...loadSet(other).cases.map(c => c.text))
  }
  return out
}

function check() {
  if (!file) fail('usage: eval.mjs check <set.json> [--v2]')
  if (!existsSync(file)) fail(`${file} does not exist yet.`)
  const set = loadSet(file)
  const v2 = rest.includes('--v2') || set.meta?.version === 'testset-v2'
  const result = v2 ? checkSetV2(set, { otherTexts: otherTexts(file) }) : checkSet(set.cases)
  const lock = readLock(file)
  console.log(`${path.basename(file)}: ${set.cases.length} cases (ar ${result.counts.ar}, en ${result.counts.en}) · sha256 ${fileSha256(file)} · ${lock ? `frozen ${lock.frozenAt}${lock.sha256 === fileSha256(file) ? '' : ' — CHANGED SINCE FREEZE'}` : 'not frozen'}`)
  if (result.agreement) console.log(`agreement: observed ${result.agreement.observed == null ? 'n/a' : result.agreement.observed.toFixed(3)}, Cohen's kappa ${result.agreement.kappa == null ? 'n/a' : result.agreement.kappa.toFixed(3)}, exact-case ${result.agreement.exactCaseAgreement == null ? 'n/a' : result.agreement.exactCaseAgreement.toFixed(3)}`)
  if (result.errors.length) fail(`${result.errors.length} problem(s):\n- ${result.errors.join('\n- ')}`)
  console.log('OK')
}

try {
  if (command === 'run') await run()
  else if (command === 'tune') await tune()
  else if (command === 'freeze') freeze()
  else if (command === 'check') check()
  else fail('usage: eval.mjs check|freeze|tune|run <set.json> [options]')
} catch (error) { fail(error.message) }
