import { describe, it, expect } from 'vitest'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import oxigraph from 'oxigraph'
import { buildWorkspaceDataset } from '../src/knowledge/workspace.js'
import { executeReadOnlyQuery } from '../src/knowledge/queryPolicy.js'

const dataset = buildWorkspaceDataset('demo')
const run = query => executeReadOnlyQuery(oxigraph.Store, dataset, query)
const values = (rows, key) => rows.map(row => row[key].value)
const PREFIX = 'PREFIX k: <urn:kamin:>\n'
const PROFILE = '<urn:kamin:graph:profile-input>'
const REFERENCE = '<urn:kamin:graph:reference>'

// Task 01 chain checks: course the student took → learning outcome → possible capability.
describe('Task 01 · course → learning outcome → capability chain over the demo graph', () => {
  it('"course taken → capability" returns rows', () => {
    const { rows } = run(`${PREFIX}SELECT DISTINCT ?course ?capability WHERE {
      GRAPH ${PROFILE} { ?person k:studied ?course }
      GRAPH ${REFERENCE} { ?course k:mapsToCapability ?capability }
    }`)
    expect(rows.length).toBeGreaterThan(0)
    const pairs = rows.map(r => `${r.course.value} ${r.capability.value}`)
    expect(pairs).toContain('urn:kamin:course:CPIT-240 urn:kamin:skill:database')
    expect(values(rows, 'course')).not.toContain('urn:kamin:course:CPIT-260')
  })

  it('every link in the chain carries its source, mapping version and review status', () => {
    const { rows } = run(`${PREFIX}SELECT ?course ?lo ?capability ?source ?version ?status WHERE {
      GRAPH ${PROFILE} { ?person k:studied ?course }
      GRAPH ${REFERENCE} {
        ?course k:hasLearningOutcome ?lo .
        ?lo k:supportsCapability ?capability ; k:catalogSource ?source ; k:mappingVersion ?version ; k:reviewStatus ?status .
      }
    }`)
    expect(rows.length).toBeGreaterThan(0)
    expect(new Set(values(rows, 'source'))).toEqual(new Set(['FCIT Catalog 2024-25']))
    expect(new Set(values(rows, 'version'))).toEqual(new Set(['fcit-map-v1']))
    expect(new Set(values(rows, 'status'))).toEqual(new Set(['proposed']))
  })

  it('an unmapped course the student took yields no capability (insufficient evidence → infer nothing)', () => {
    expect(run(`${PREFIX}ASK { GRAPH ${PROFILE} { ?person k:studied <urn:kamin:course:CPIT-260> } }`).value).toBe(true)
    expect(run(`${PREFIX}SELECT ?capability WHERE { <urn:kamin:course:CPIT-260> k:mapsToCapability ?capability }`).rows).toEqual([])
    expect(run(`${PREFIX}SELECT ?capability WHERE { <urn:kamin:course:CPIT-260> k:hasLearningOutcome ?lo . ?lo k:supportsCapability ?capability }`).rows).toEqual([])
    const { rows } = run(`${PREFIX}SELECT DISTINCT ?course WHERE {
      GRAPH ${PROFILE} { ?person k:studied ?course }
      FILTER NOT EXISTS { ?course k:mapsToCapability ?capability }
    }`)
    expect(values(rows, 'course')).toEqual(['urn:kamin:course:CPIT-260'])
  })

  it('every knowledge-graph and course-map relation keeps its source, decision role and review state (cq10)', () => {
    // Filtered per source/subject so the workspace's 100-row display cap cannot hide rows.
    const relation = (source, subject = '?s') => run(`${PREFIX}PREFIX rdf: <http://www.w3.org/1999/02/22-rdf-syntax-ns#>
      SELECT ?s ?p ?o ?role ?reviewed ?status WHERE { GRAPH ${REFERENCE} {
        ?edge rdf:subject ?s ; rdf:predicate ?p ; rdf:object ?o ; k:sourceId "${source}" ; k:decisionRole ?role .
        ${subject === '?s' ? '' : `FILTER(?s = ${subject})`}
        OPTIONAL { ?edge k:reviewedAt ?reviewed } OPTIONAL { ?edge k:reviewStatus ?status } } }`).rows
    const esco = relation('source-esco-1.2.1')
    expect(esco.length).toBeGreaterThan(0)
    expect(esco.every(r => r.reviewed?.value === '2026-09-27')).toBe(true)
    expect(relation('source-onet-31.0').length).toBeGreaterThan(0)
    const db = relation('source-fcit-catalog-2024-25', '<urn:kamin:course:CPIT-240>').filter(r => r.p.value === 'urn:kamin:mapsToCapability')
    expect(db.map(r => [r.o.value, r.role.value, r.status.value])).toEqual([['urn:kamin:skill:database', 'academic-course-mapping', 'proposed']])
    // Not reviewed by the department yet, so no review date is claimed.
    expect(db[0].reviewed).toBeUndefined()
  })

  it('a course that is not in the catalog has no node to infer from', () => {
    expect(run(`${PREFIX}ASK { <urn:kamin:course:STAT-201> ?p ?o }`).value).toBe(false)
    expect(run(`${PREFIX}ASK { ?s ?p ?o FILTER(STRSTARTS(STR(?s), "urn:kamin:course-template:")) }`).value).toBe(false)
  })
})

// The ten official competency questions (cq01..cq10*.rq) from the project library.
// Drop them in tests/fixtures/competency-questions/ with an expected.json; each file then
// becomes a test automatically.
const CQ_DIR = new URL('./fixtures/competency-questions/', import.meta.url)
const cqFiles = existsSync(CQ_DIR) ? readdirSync(CQ_DIR).filter(f => /^cq\d{2}.*\.rq$/i.test(f)).sort() : []
const expectedPath = new URL('expected.json', CQ_DIR)
const expected = existsSync(expectedPath) ? JSON.parse(readFileSync(expectedPath, 'utf8')) : {}

describe('Task 01 · ten SPARQL competency questions', () => {
  if (!cqFiles.length) {
    it.todo('cq01..cq10 — waiting for the .rq files from kamin/competency-questions/queries/')
    return
  }
  it('has all ten questions', () => expect(cqFiles).toHaveLength(10))
  for (const file of cqFiles) {
    it(`${file} answers as expected`, () => {
      const result = run(readFileSync(new URL(file, CQ_DIR), 'utf8'))
      const spec = expected[file]
      expect(spec, `add an entry for ${file} in expected.json`).toBeTruthy()
      if (result.kind === 'ask') return expect(result.value).toBe(spec.ask)
      if ('rows' in spec) expect(result.rows.length).toBe(spec.rows)
      if ('minRows' in spec) expect(result.rows.length).toBeGreaterThanOrEqual(spec.minRows)
      for (const [variable, list] of Object.entries(spec.contains || {})) expect(values(result.rows.filter(r => r[variable]), variable)).toEqual(expect.arrayContaining(list))
      for (const [variable, list] of Object.entries(spec.excludes || {})) for (const value of list) expect(values(result.rows.filter(r => r[variable]), variable)).not.toContain(value)
    })
  }
})
