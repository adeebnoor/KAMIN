import { describe, it, expect } from 'vitest'
import { deleteItem, withdrawConsent, deleteEverythingPreview, orphanCheck, regrantNotice } from '../src/utils/dataControl.js'
import { profileSkills } from '../src/utils/engine.js'
import { projectStateToPerson360 } from '../src/ontology/projector.js'
import { emptyInsightState } from '../src/insight.js'

// Task 06 · deletion and consent withdrawal that say exactly what was removed.
const row = (code, grade) => ({ code, name: code, grade, source: 'pdf' })
const insight = () => ({ ...emptyInsightState(), declaredPreferences: { careerInterest: 'data' }, digitalInterests: { noticeVersion: 'digital-interests-consent-2026-09-27', analysisConsent: true, contextConsent: true, grantedAt: '2026-11-01T00:00:00.000Z', confirmed: [{ topicId: 'data', matchedTerms: ['sql'], confirmedAt: '2026-11-01T00:00:00.000Z', methodVersion: 'kamin-topic-keywords-v1', sourceType: 'student-selected-text', reviewStatus: 'student-confirmed' }] } })
const base = () => ({
  approved: true, college: 'FCIT', goal: 'data', consents: { analyze: true, insight: true, advisor: false, research: false },
  courses: [row('CPIT-240', 'B'), row('CPCS-241', 'A'), row('STAT-110', 'A'), row('CPIT-250', 'A')],
  credentials: [{ id: 'cred-1', credentialId: 'cred-1', outcome: 'unverified', issuerTrusted: false, achievements: [{ id: 'urn:kamin:skill:database', name: 'SQL badge' }] }],
  projects: [{ id: 'p1', title: 'SQL dashboard', kind: 'repository', skillIds: ['database'], reviewStatus: 'unreviewed' }],
  tasks: [{ taskId: 'task-sql-analysis', status: 'in-progress' }],
  recommendationReviews: [{ id: 'review-1', kind: 'pathway', targetId: 'job-data-analyst', action: 'accepted', title: { ar: 'محلل بيانات', en: 'Data analyst' } }],
  needsReview: [{ kind: 'project', id: 'p1', title: { ar: 'SQL dashboard', en: 'SQL dashboard' }, skillIds: ['software'], status: 'needs-review', flaggedAt: '2026-11-01T00:00:00.000Z' }],
  insight: insight(), audit: [],
})
const ids = state => profileSkills(state).map(s => s.id).sort()
const text = summary => [...summary.sentences.ar, ...summary.sentences.en].join(' ')

describe('withdrawConsent', () => {
  it("'analyze' leaves no courses, no academic claims and no reviews built on them, and names what was removed", () => {
    const { state, summary } = withdrawConsent(base(), 'analyze', { lang: 'en' })
    expect(state.courses).toEqual([])
    expect(state.approved).toBe(false)
    expect(state.consents.analyze).toBe(false)
    expect(state.recommendationReviews).toEqual([])
    expect(state.projects).toEqual([])
    expect(state.tasks).toEqual([])
    expect(state.credentials).toEqual([])
    expect(state.needsReview).toEqual([])
    const graph = projectStateToPerson360({ state, skills: profileSkills(state) })
    expect(graph.claims.filter(c => ['kamin:studied', 'kamin:demonstrates', 'kamin:verifiedBy'].includes(c.predicate))).toEqual([])
    expect(summary.droppedCapabilities.map(l => l.en).sort()).toEqual(['Databases', 'Quantitative analysis', 'Requirements analysis'])
    expect(summary.sentences.en.join(' ')).toContain('Deleted courses: CPIT-240, CPCS-241, STAT-110, CPIT-250.')
    expect(summary.sentences.en.join(' ')).toContain('“SQL dashboard”')
    expect(summary.sentences.en.join(' ')).toContain('Removed “Databases” — because you withdrew consent to analyze your record.')
    expect(summary.sentences.en.join(' ')).toMatch(/fit judgments were recomputed; changed:/)
    expect(summary.sentences.en.join(' ')).toContain('Kept as they were: your interests, preferences, goal')
    expect(summary.sentences.ar.join(' ')).toContain('أزيل 4 مقررًا و3 قدرة')
    expect(summary.sentences.ar.join(' ')).toContain('فلن تعود البيانات المحذوفة')
    // interests and goal stayed
    expect(state.goal).toBe('data')
    expect(state.insight.declaredPreferences).toEqual({ careerInterest: 'data' })
  })

  it("'insight' removes preferences, goal and interests but keeps academic evidence", () => {
    const before = base()
    const { state, summary } = withdrawConsent(before, 'insight', { lang: 'ar' })
    expect(state.goal).toBe(null)
    expect(state.insight.declaredPreferences).toEqual({})
    expect(state.insight.digitalInterests.confirmed).toEqual([])
    expect(state.consents.insight).toBe(false)
    expect(state.courses).toHaveLength(4)
    expect(ids(state)).toEqual(ids(before))
    expect(summary.droppedCapabilities).toEqual([])
    expect(text(summary)).toContain('الأدلة الأكاديمية بقيت كما هي')
    expect(text(summary)).toContain('Deleted digital interests: “Data analysis”')
  })

  it('advisor/research only switch off and change no data', () => {
    const { state, summary } = withdrawConsent({ ...base(), consents: { ...base().consents, advisor: true } }, 'advisor')
    expect(state.consents.advisor).toBe(false)
    expect(state.courses).toHaveLength(4)
    expect(text(summary)).toContain('No real sharing happens')
    expect(() => withdrawConsent(base(), 'nonsense')).toThrow('UNKNOWN_PURPOSE')
  })
})

describe('deleteItem', () => {
  it('deleting a project does not touch courses or capabilities and clears its needs-review flag', () => {
    const before = base()
    const { state, summary } = deleteItem(before, { kind: 'project', id: 'p1' })
    expect(state.projects).toEqual([])
    expect(state.courses).toEqual(before.courses)
    expect(ids(state)).toEqual(ids(before))
    expect(state.needsReview.some(i => i.kind === 'project' && i.id === 'p1')).toBe(false)
    expect(summary.droppedCapabilities).toEqual([])
    expect(text(summary)).toContain('Deleted the self-declared project “SQL dashboard” from this device.')
  })

  it('deleting a course drops only capabilities for which it was the only evidence', () => {
    // database has CPIT-240 and CPCS-241; statistics has only STAT-110
    const one = deleteItem(base(), { kind: 'course', id: 'cpit240' })
    expect(one.state.courses.map(c => c.code)).toEqual(['CPCS-241', 'STAT-110', 'CPIT-250'])
    expect(ids(one.state)).toContain('database')
    expect(one.summary.droppedCapabilities).toEqual([])
    expect(text(one.summary)).toContain('CPIT-240 no longer counts as evidence for “Databases”')
    const two = deleteItem(base(), { kind: 'course', id: 'STAT-110' })
    expect(ids(two.state)).not.toContain('statistics')
    expect(two.summary.droppedCapabilities.map(l => l.en)).toEqual(['Quantitative analysis'])
    expect(text(two.summary)).toContain('Removed “Quantitative analysis” — because the course was removed from your record.')
    expect(two.state.courses).toHaveLength(3)
  })

  it('a course deletion that removes a capability flags derived items instead of deleting them', () => {
    const before = { ...base(), courses: [row('CPIT-240', 'B'), row('STAT-110', 'A')] }
    const { state } = deleteItem(before, { kind: 'course', id: 'CPIT-240' })
    expect(state.recommendationReviews).toHaveLength(1)
    expect(state.tasks).toHaveLength(1)
    expect(state.needsReview.map(i => `${i.kind}:${i.id}`).sort()).toEqual(['project:p1', 'recommendation-review:review-1', 'task:task-sql-analysis'])
  })

  it('deletes a credential and a confirmed interest', () => {
    const cred = deleteItem(base(), { kind: 'credential', id: 'cred-1' })
    expect(cred.state.credentials).toEqual([])
    expect(text(cred.summary)).toContain('“SQL badge”')
    const interest = deleteItem(base(), { kind: 'interest', id: 'data' }, { lang: 'en' })
    expect(interest.state.insight.digitalInterests.confirmed).toEqual([])
    expect(interest.state.insight.declaredPreferences).toEqual({ careerInterest: 'data' })
    expect(text(interest.summary)).toContain('Deleted the confirmed digital interest “Data analysis”')
    expect(() => deleteItem(base(), { kind: 'course', id: 'CPIT-999' })).toThrow('ITEM_NOT_FOUND')
  })

  it('no claim points to a deleted item after any operation', () => {
    const ops = [
      s => deleteItem(s, { kind: 'course', id: 'CPIT-240' }).state,
      s => deleteItem(s, { kind: 'course', id: 'STAT-110' }).state,
      s => deleteItem(s, { kind: 'project', id: 'p1' }).state,
      s => deleteItem(s, { kind: 'credential', id: 'cred-1' }).state,
      s => withdrawConsent(s, 'analyze').state,
      s => withdrawConsent(s, 'insight').state,
    ]
    for (const op of ops) {
      const state = op(base())
      expect(orphanCheck(state)).toEqual({ removed: [], dangling: [] })
    }
  })
})

describe('audit and copy', () => {
  it('each operation adds one audit line with only the type and counts, never the deleted content', () => {
    const results = [
      deleteItem(base(), { kind: 'course', id: 'STAT-110' }, { lang: 'en' }),
      deleteItem(base(), { kind: 'project', id: 'p1' }, { lang: 'en' }),
      withdrawConsent(base(), 'analyze', { lang: 'en' }),
      withdrawConsent(base(), 'insight', { lang: 'ar' }),
    ]
    for (const { state } of results) {
      expect(state.audit).toHaveLength(1)
      expect(state.audit[0].label).not.toMatch(/STAT-110|CPIT|SQL dashboard|SQL badge|Data analysis|محلل بيانات/)
    }
    expect(results[0].state.audit[0].label).toBe('Item deleted: course (1)')
    expect(results[2].state.audit[0].label).toBe('Transcript-analysis consent withdrawn: 4 course(s), 1 project(s), 1 task(s), 1 credential(s), 1 review(s) deleted')
  })

  it('messages carry no technical IDs or percentages', () => {
    for (const { summary } of [deleteItem(base(), { kind: 'course', id: 'STAT-110' }), withdrawConsent(base(), 'analyze'), withdrawConsent(base(), 'insight')]) {
      expect(text(summary)).not.toMatch(/urn:kamin|%/)
    }
    expect(regrantNotice('insight', 'en')).toContain('the deleted data does not come back')
  })

  it('the delete-everything preview lists counts and warns about copies outside KAMIN', () => {
    const preview = deleteEverythingPreview(base(), 'en')
    expect(preview.items.find(i => i.label === 'courses').count).toBe(4)
    expect(preview.items.find(i => i.label === 'self-declared projects').count).toBe(1)
    expect(preview.outside).toContain('encrypted backups you downloaded earlier')
    expect(preview.outside).toContain('share links')
  })
})
