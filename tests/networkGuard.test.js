import { describe, it, expect } from 'vitest'
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs'
import path from 'node:path'
import { RUNTIME_MANIFEST, NETWORK_FEATURES } from '../src/content/runtimeManifest.js'
import { EMBEDDING_MODEL } from '../src/semantic/config.js'

// Task 16 · the app makes no outside calls. Every network primitive in the shipped code must be an
// allowlisted same-origin use tied to a feature in src/content/runtimeManifest.js, and no shipped
// file may name an outside AI/API host.

const ROOT = path.resolve(import.meta.dirname, '..')
const rel = file => path.relative(ROOT, file).split(path.sep).join('/')
const walk = dir => readdirSync(dir).flatMap(name => {
  const full = path.join(dir, name)
  return statSync(full).isDirectory() ? walk(full) : [full]
})
const CODE = /\.(m?js|jsx|ts|tsx)$/
// Shipped code: the app (src/), the static scripts copied to the site (public/*.js) and index.html.
const shipped = [
  ...walk(path.join(ROOT, 'src')).filter(f => CODE.test(f) || f.endsWith('.json')),
  ...readdirSync(path.join(ROOT, 'public')).filter(f => CODE.test(f)).map(f => path.join(ROOT, 'public', f)),
  path.join(ROOT, 'index.html'),
]
const code = shipped.filter(f => !f.endsWith('.json'))

export const PRIMITIVES = {
  fetch: /\bfetch\s*\(/g,
  XMLHttpRequest: /\bXMLHttpRequest\b/g,
  WebSocket: /\bWebSocket\b/g,
  sendBeacon: /\bsendBeacon\b/g,
  EventSource: /\bEventSource\b/g,
  importScripts: /\bimportScripts\s*\(/g,
}

// The only allowed network calls. Each one names its manifest feature and how many hits it has.
export const ALLOWLIST = [
  { file: 'src/semantic/recall.worker.js', primitive: 'fetch', count: 2, feature: 'embeddings', why: 'model files from /models/ on this site' },
  { file: 'public/sw.js', primitive: 'fetch', count: 3, feature: 'offline-cache', why: 'offline copy of this site’s own files; other origins are ignored' },
]

// Outside AI and API hosts that must never appear in shipped code.
export const BLOCKED_HOSTS = [
  'api.openai.com', 'openai.azure.com', 'generativelanguage.googleapis.com', 'aiplatform.googleapis.com',
  'api.anthropic.com', 'api.cohere.ai', 'api.cohere.com', 'api.mistral.ai', 'api-inference.huggingface.co',
  'huggingface.co', 'api.groq.com', 'api.deepseek.com', 'openrouter.ai', 'api.together.xyz', 'api.x.ai',
  'localhost:11434', '127.0.0.1:11434', 'cdn.jsdelivr.net', 'unpkg.com',
]

const strip = source => source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/.*$/gm, '$1')

export function scanNetworkCalls(files = code) {
  const hits = []
  for (const file of files) {
    const source = strip(readFileSync(file, 'utf8'))
    for (const [primitive, re] of Object.entries(PRIMITIVES)) {
      const count = (source.match(re) || []).length
      if (count) hits.push({ file: rel(file), primitive, count })
    }
  }
  return hits
}

describe('network guard: no outside calls from the app', () => {
  it('scans a real code base (sanity)', () => {
    expect(code.length).toBeGreaterThan(50)
    expect(code.some(f => rel(f) === 'src/App.jsx')).toBe(true)
  })

  it('every fetch / XMLHttpRequest / WebSocket / sendBeacon / EventSource / importScripts is allowlisted', () => {
    const unexpected = scanNetworkCalls().filter(hit => !ALLOWLIST.some(a => a.file === hit.file && a.primitive === hit.primitive && a.count === hit.count))
    expect(unexpected, 'network calls outside the allowlist (add a manifest feature and an allowlist entry, same-origin only)').toEqual([])
  })

  it('every allowlist entry still exists, so the list cannot go stale', () => {
    const hits = scanNetworkCalls()
    for (const entry of ALLOWLIST) expect(hits, entry.file).toContainEqual({ file: entry.file, primitive: entry.primitive, count: entry.count })
  })

  it('no shipped file names an outside AI or API host', () => {
    const found = []
    for (const file of shipped) {
      const source = readFileSync(file, 'utf8').toLowerCase()
      for (const host of BLOCKED_HOSTS) if (source.includes(host)) found.push(`${rel(file)}: ${host}`)
    }
    expect(found).toEqual([])
  })

  it('no network call is given an absolute http(s) or protocol-relative address', () => {
    const found = []
    for (const file of code) {
      const source = strip(readFileSync(file, 'utf8'))
      for (const m of source.matchAll(/\b(fetch|sendBeacon|EventSource|WebSocket|importScripts)\s*\(\s*['"`](https?:|wss?:|\/\/)/g)) found.push(`${rel(file)}: ${m[0]}`)
    }
    expect(found).toEqual([])
  })

  it('allowlisted calls are tied to manifest features that declare them, and vice versa', () => {
    for (const entry of ALLOWLIST) {
      const feature = RUNTIME_MANIFEST.find(item => item.id === entry.feature)
      expect(feature, entry.feature).toBeTruthy()
      expect(feature.network?.target).toBe('same-origin')
      expect(feature.code).toContain(entry.file)
    }
    expect(NETWORK_FEATURES.map(item => item.id).sort()).toEqual([...new Set(ALLOWLIST.map(a => a.feature))].sort())
  })

  it('the allowlisted calls really are same-origin', () => {
    // Model: a root-relative path, remote models off, and the host pinned to this site.
    expect(EMBEDDING_MODEL.root).toMatch(/^\/(?!\/)/)
    const worker = readFileSync(path.join(ROOT, 'src/semantic/recall.worker.js'), 'utf8')
    expect(worker).toContain('env.allowRemoteModels=false')
    expect(worker).toContain('env.remoteHost=location.origin')
    expect(worker).toMatch(/fetch\(model\.root\+/)
    // Pilot (Task 18): no endpoint at all any more; the study file is downloaded and handed over.
    const pilot = readFileSync(path.join(ROOT, 'src/utils/pilotAnalytics.js'), 'utf8')
    expect(pilot).not.toMatch(/ENDPOINT|\bfetch\s*\(|sendBeacon|XMLHttpRequest/)
    expect(RUNTIME_MANIFEST.find(item => item.id === 'pilot-feedback')).toMatchObject({ runsIn: 'browser', storedIn: 'study', network: null })
    // Offline cache: returns before any request to another origin.
    expect(readFileSync(path.join(ROOT, 'public/sw.js'), 'utf8')).toContain('if (url.origin !== location.origin) return')
    // OCR and PDF readers load their files from this site, not a CDN.
    const transcript = readFileSync(path.join(ROOT, 'src/utils/transcript.js'), 'utf8')
    for (const key of ['workerPath', 'corePath', 'langPath']) expect(transcript).toMatch(new RegExp(`${key}:'/ocr/`))
  })

  it('catches an outside call if someone adds one (self-test on a sample)', () => {
    const sample = "export const ask=()=>fetch('https://api.openai.com/v1/chat/completions',{method:'POST'})"
    const hasPrimitive = PRIMITIVES.fetch.test(strip(sample)); PRIMITIVES.fetch.lastIndex = 0
    expect(hasPrimitive).toBe(true)
    expect(BLOCKED_HOSTS.some(host => sample.includes(host))).toBe(true)
    expect(/\bfetch\s*\(\s*['"`](https?:|\/\/)/.test(sample)).toBe(true)
  })
})

describe('runtime manifest: what runs where', () => {
  const REQUIRED = ['transcript-reading', 'course-mapping', 'evidence-levels', 'matching', 'project-suggestion', 'embeddings',
    'local-save', 'encrypted-backup', 'share-link', 'credential-verification', 'pilot-feedback', 'accounts']

  it('lists every feature the task names, once', () => {
    const ids = RUNTIME_MANIFEST.map(item => item.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const id of REQUIRED) expect(ids).toContain(id)
  })

  it('nothing runs on a server: only "browser" or "not-built"', () => {
    for (const item of RUNTIME_MANIFEST) expect(['browser', 'not-built'], item.id).toContain(item.runsIn)
  })

  it('accounts, central storage and external AI are listed as not built', () => {
    for (const id of ['accounts', 'central-storage', 'external-ai']) expect(RUNTIME_MANIFEST.find(item => item.id === id)?.runsIn).toBe('not-built')
  })

  it('every entry is complete in Arabic and English, and its code exists', () => {
    for (const item of RUNTIME_MANIFEST) {
      for (const key of ['name', 'does', 'data']) for (const lang of ['ar', 'en']) expect(item[key][lang]?.trim(), `${item.id}.${key}.${lang}`).toBeTruthy()
      for (const file of item.code) expect(existsSync(path.join(ROOT, file)), `${item.id}: ${file}`).toBe(true)
      if (item.runsIn === 'browser') expect(item.code.length, item.id).toBeGreaterThan(0)
    }
  })
})

describe('the "What runs where" page matches the manifest', async () => {
  const { runsWherePage } = await import('../scripts/runs-where-page.mjs')
  const { footerItems } = await import('../public/site-content.js')
  for (const lang of ['ar', 'en']) {
    it(`${lang}: one row per built feature and one item per feature that is not built`, () => {
      const [title, lead, body] = runsWherePage(lang)
      expect(title).toBe(lang === 'ar' ? 'ما الذي يعمل وأين' : 'What runs where')
      expect(lead).toBeTruthy()
      for (const item of RUNTIME_MANIFEST) {
        expect(body, item.id).toContain(`data-feature="${item.id}" data-runs-in="${item.runsIn}"`)
        expect(body, item.id).toContain(item.name[lang].replaceAll('&', '&amp;').replaceAll('<', '&lt;'))
      }
      expect(body.match(/data-feature=/g)).toHaveLength(RUNTIME_MANIFEST.length)
      expect(body).not.toMatch(/data-runs-in="server"/)
    })
  }
  it('is linked from the footer of every public page', () => {
    expect(footerItems.map(([file]) => file)).toContain('runs-where.html')
  })
})
