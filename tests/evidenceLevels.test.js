import { describe, it, expect } from 'vitest'
import { webcrypto } from 'node:crypto'
import { evidenceLevel, evidenceSentence, gradeCap, weakest, EVIDENCE_LEVELS_VERSION, levelLabel, basisLabel } from '../src/evidence/levels.js'
import { inferSkills, awaitingEvidence, rowEvidence } from '../src/utils/engine.js'
import { editCourseRow } from '../src/utils/provenance.js'
import { demoCourses } from '../src/data.js'
import { projectStateToPerson360 } from '../src/ontology/projector.js'
import { indexPersonGraph, strongestCapabilityPath } from '../src/matching/graph.js'
import { buildMatchingProfile, matchTargets } from '../src/matching/engine.js'
import { verifyCredential, signCredential, ed25519Multikey } from '../src/credentials/verify.js'
import { buildCredentialRecord, normalizeCredentialRecords } from '../src/credentials/records.js'

const approved = { provenance: 'document', mappingStatus: 'approved' }

describe('Task 02 · evidenceLevel rules (ordinal, weakest link wins)', () => {
  // [description, input, expected level]
  const table = [
    // 1. Grade
    ['A, project, document, approved → strong', { grade: 'A', assessment: 'project', ...approved }, 'strong'],
    ['B+, lab, document, approved → strong', { grade: 'B+', assessment: 'lab', ...approved }, 'strong'],
    ['C, project → moderate (grade cap)', { grade: 'C', assessment: 'project', ...approved }, 'moderate'],
    ['D, project → limited (grade cap)', { grade: 'D+', assessment: 'project', ...approved }, 'limited'],
    ['F creates no evidence', { grade: 'F', assessment: 'project', ...approved }, 'none'],
    ['W creates no evidence', { grade: 'W', assessment: 'project', ...approved }, 'none'],
    ['I creates no evidence', { grade: 'I', assessment: 'project', ...approved }, 'none'],
    ['Arabic أ maps like A', { grade: 'أ', assessment: 'project', ...approved }, 'strong'],
    ['Arabic هـ is a fail', { grade: 'هـ', assessment: 'project', ...approved }, 'none'],
    ['numeric 92 → strong', { grade: '92', assessment: 'project', ...approved }, 'strong'],
    ['numeric 65 → limited', { grade: '65', assessment: 'project', ...approved }, 'limited'],
    ['numeric 40 → none', { grade: '40', assessment: 'project', ...approved }, 'none'],
    // 2. Assessment type
    ['A, exam → moderate (exam cap)', { grade: 'A', assessment: 'exam', ...approved }, 'moderate'],
    ['A, mixed → moderate', { grade: 'A', assessment: 'mixed', ...approved }, 'moderate'],
    ['A, unknown assessment → limited', { grade: 'A', assessment: 'unknown', ...approved }, 'limited'],
    ['A, missing assessment → limited', { grade: 'A', ...approved }, 'limited'],
    // 3. Source
    ['declared (typed by hand) → none', { grade: 'A', assessment: 'project', provenance: 'declared', mappingStatus: 'approved' }, 'none'],
    ['synthetic example keeps its level', { grade: 'A', assessment: 'project', provenance: 'synthetic', mappingStatus: 'approved' }, 'strong'],
    ['edited D→B uses the original D → limited', { grade: 'B', originalGrade: 'D', editedFields: ['grade'], assessment: 'project', provenance: 'edited', mappingStatus: 'approved' }, 'limited'],
    ['edited A→C (lowered) uses C → moderate', { grade: 'C', originalGrade: 'A', editedFields: ['grade'], assessment: 'project', provenance: 'edited', mappingStatus: 'approved' }, 'moderate'],
    ['edited name only keeps the grade level', { grade: 'A', editedFields: ['name'], assessment: 'project', provenance: 'edited', mappingStatus: 'approved' }, 'strong'],
    ['edited course code caps at limited', { grade: 'A', editedFields: ['code'], assessment: 'project', provenance: 'edited', mappingStatus: 'approved' }, 'limited'],
    ['verified credential (T4) → strong practical', { provenance: 'verified-credential' }, 'strong'],
    // 4. Mapping status
    ['proposed mapping caps at limited', { grade: 'A', assessment: 'project', provenance: 'document', mappingStatus: 'proposed' }, 'limited'],
    ['unmapped course → none', { grade: 'A', assessment: 'project', provenance: 'document', mappingStatus: 'missing' }, 'none'],
  ]
  it.each(table)('%s', (_, input, level) => {
    const result = evidenceLevel(input)
    expect(result.level).toBe(level)
    expect(result.version).toBe(EVIDENCE_LEVELS_VERSION)
    for (const r of result.reasons) {
      expect(r.code).toMatch(/^[a-z-]+$/)
      expect(r.ar.length).toBeGreaterThan(2)
      expect(r.en.length).toBeGreaterThan(2)
    }
  })

  it('weakest link: a high grade never compensates for a weak source, assessment or mapping', () => {
    expect(weakest('strong', 'limited', 'strong')).toBe('limited')
    const r = evidenceLevel({ grade: 'A+', assessment: 'exam', provenance: 'document', mappingStatus: 'proposed' })
    expect(r.level).toBe('limited')
    expect(r.reasons.filter(x => x.limiting).map(x => x.code)).toEqual(['mapping-proposed'])
  })

  it('separates academically supported from demonstrated in practice', () => {
    expect(evidenceLevel({ grade: 'A', assessment: 'project', ...approved }).basis).toBe('academic')
    expect(evidenceLevel({ provenance: 'verified-credential' }).basis).toBe('practical')
    expect(basisLabel('academic', 'en')).toBe('Academically supported')
    expect(basisLabel('practical', 'ar')).toBe('مثبت عمليًا')
  })

  it('explains a level in a short sentence in both languages, without numbers or percentages', () => {
    const r = evidenceLevel({ grade: 'B', assessment: 'exam', ...approved })
    expect(evidenceSentence(r, 'en')).toBe('Moderate clue: grade B, in an exam-based course, from an unedited document, course mapping approved by the department.')
    expect(evidenceSentence(r, 'ar')).toMatch(/^قرينة متوسطة: /)
    expect(evidenceSentence(r, 'en')).not.toMatch(/%|\d+\.\d|confidence/i)
    expect(levelLabel('none', 'en')).toBe('Not enough evidence')
    expect(gradeCap('P')).toBe('none')
  })
})

describe('Task 02 · acceptance criteria through inferSkills', () => {
  it('a manual row with grade A creates no capability and is listed as waiting for a document', () => {
    const manual = { code: 'CPIT-240', name: 'Databases', grade: 'A', source: 'manual' }
    expect(inferSkills([manual])).toEqual([])
    const waiting = awaitingEvidence([manual])
    expect(waiting.map(w => [w.code, w.skills])).toEqual([['CPIT-240', ['database']]])
    expect(waiting[0].reasons.map(r => r.en).join(' ')).toMatch(/waiting for a document or review/)
    expect(awaitingEvidence([{ ...manual, source: 'pdf' }])).toEqual([])
  })

  it('a row edited from D to B is limited, never strong', () => {
    const extracted = { code: 'CPIT-240', name: 'Databases (I)', grade: 'D', source: 'pdf' }
    const edited = editCourseRow(extracted, 'grade', 'B')
    expect(edited.edits.grade).toBe('D')
    expect(rowEvidence(edited).level).toBe('limited')
    const [database] = inferSkills([edited])
    expect(database.evidenceLevel).toBe('limited')
    expect(database.evidence[0].reasons.map(r => r.code)).toContain('grade-original')
  })

  it('exam with A is moderate and project with A is strong once the mapping is approved', () => {
    expect(evidenceLevel({ grade: 'A', assessment: 'exam', provenance: 'document', mappingStatus: 'approved' }).level).toBe('moderate')
    expect(evidenceLevel({ grade: 'A', assessment: 'project', provenance: 'document', mappingStatus: 'approved' }).level).toBe('strong')
  })

  it('F or W creates no evidence', () => {
    for (const grade of ['F', 'W']) expect(inferSkills([{ code: 'CPIT-240', name: 'Databases (I)', grade, source: 'pdf' }])).toEqual([])
  })

  it('reports ordinal levels only — no numeric confidence on any capability', () => {
    const skills = inferSkills(demoCourses)
    expect(skills.length).toBeGreaterThan(0)
    for (const skill of skills) {
      expect(skill).not.toHaveProperty('confidence')
      expect(skill).not.toHaveProperty('confidenceLabel')
      expect(['strong', 'moderate', 'limited']).toContain(skill.evidenceLevel)
      expect(skill.basis).toBe('academic')
      expect(skill.practicalLevel).toBe('none')
      for (const row of skill.evidence) expect(row).not.toHaveProperty('weight')
    }
    // Today every mapping is proposed, so honest course evidence is at most limited.
    expect(new Set(skills.map(s => s.evidenceLevel))).toEqual(new Set(['limited']))
  })
})

describe('Task 02 · evidence levels in RDF and matching', () => {
  it('writes kamin:evidenceLevel and the levels version on every demonstrates claim', () => {
    const graph = projectStateToPerson360({ state: { courses: demoCourses }, skills: inferSkills(demoCourses) })
    const claims = graph.claims.filter(c => c.predicate === 'kamin:demonstrates')
    expect(claims.length).toBeGreaterThan(0)
    for (const claim of claims) {
      expect(claim).toMatchObject({ evidenceLevel: 'limited', evidenceStrength: 'limited', evidenceLevelsVersion: EVIDENCE_LEVELS_VERSION, evidenceBasis: 'academic' })
      expect(claim.metadata.evidenceReasons).toContain('mapping-proposed')
    }
  })

  it('ranks paths by evidence level, with practical evidence ahead at the same level', () => {
    const paths = [
      { id: 'a', evidenceLevel: 'limited', basis: 'academic' },
      { id: 'b', evidenceLevel: 'moderate', basis: 'academic' },
      { id: 'c', evidenceLevel: 'moderate', basis: 'practical' },
      { id: 'legacy', evidenceStrength: 'high' },
    ]
    expect(strongestCapabilityPath(paths).id).toBe('c')
    expect(strongestCapabilityPath([{ id: 'x', evidenceStrength: 'medium' }, { id: 'y', evidenceStrength: 'high' }]).id).toBe('y')
  })

  it('a credential verified against a trusted (fixture) issuer is practical evidence that matching uses', async () => {
    const pair = await webcrypto.subtle.generateKey({ name: 'Ed25519' }, true, ['sign', 'verify'])
    const raw = await webcrypto.subtle.exportKey('raw', pair.publicKey)
    const issuer = { id: 'did:example:fixture-university', name: 'Fixture University (test only)', keys: [{ id: 'did:example:fixture-university#key-1', publicKeyMultibase: ed25519Multikey(raw) }] }
    const doc = {
      '@context': ['https://www.w3.org/ns/credentials/v2', 'https://purl.imsglobal.org/spec/ob/v3p0/context-3.0.3.json'],
      id: 'urn:uuid:fixture-credential', type: ['VerifiableCredential', 'AchievementCredential'],
      issuer: { id: issuer.id, type: 'Profile', name: issuer.name },
      validFrom: '2026-09-01T00:00:00Z', validUntil: '2028-09-01T00:00:00Z',
      credentialSubject: { type: 'AchievementSubject', id: 'did:example:student', achievement: { id: 'urn:kamin:skill:statistics', type: 'Achievement', name: 'Statistics' } },
    }
    const now = new Date('2026-10-01T00:00:00Z')
    const signed = await signCredential(doc, { privateKey: pair.privateKey, verificationMethod: issuer.keys[0].id })
    const result = await verifyCredential(signed, { trustedIssuers: [issuer], now })
    expect(result.outcome).toBe('verified')
    const credentials = normalizeCredentialRecords([buildCredentialRecord(signed, result, now)])

    const courses = [{ code: 'CPIT-240', name: 'Databases (I)', grade: 'A', source: 'pdf' }]
    const skills = inferSkills(courses, { credentials })
    const statistics = skills.find(s => s.id === 'statistics')
    expect(statistics).toMatchObject({ evidenceLevel: 'strong', practicalLevel: 'strong', academicLevel: 'none', basis: 'practical', evidence: [] })
    expect(statistics.practicalEvidence[0]).toMatchObject({ kind: 'credential', issuerName: 'Fixture University (test only)' })

    // The same record from an untrusted issuer gives nothing.
    expect(inferSkills(courses, { credentials: credentials.map(c => ({ ...c, issuerTrusted: false })) }).some(s => s.id === 'statistics')).toBe(false)

    const graph = projectStateToPerson360({ state: { courses, credentials, goal: 'data', approved: true }, skills })
    const index = indexPersonGraph(graph)
    const path = index.capabilities.get('statistics')?.[0]
    expect(path).toMatchObject({ relation: 'kamin:verifiedBy', basis: 'practical', evidenceLevel: 'strong' })
    const analyst = matchTargets(buildMatchingProfile({ graph }), { lang: 'en' }).find(m => m.id === 'job-data-analyst')
    expect(analyst.missingSkills).not.toContain('statistics')
    expect(analyst.semanticPaths.find(p => p.kind === 'capability-match' && p.capabilityKey === 'statistics').relationChain.map(e => e.predicate)).toContain('kamin:verifiedBy')
  })
})
