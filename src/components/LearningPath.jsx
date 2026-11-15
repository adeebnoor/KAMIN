// Task 19 · "Suggested learning path" (planned feature, CPIT-498 skeleton). Gap first, then only the
// items that close that gap, each with its reason. The list is local (src/catalog/learning-opportunities.json);
// nothing is fetched. Items not yet reviewed by two team members carry an "illustrative example" label.
import { useEffect, useMemo, useState } from 'react'
// Task 24: on the Courses tab the path starts as a one-line summary ("Suggested learning path · Planned
// feature · 1 suggested step for Business Analyst · Show"), so the course cards are on the first screen.
// Its content and the "planned" label are unchanged when it is opened.
import { PATH_FIELDS, computeGap } from '../path/gap.js'
import { suggestPath, catalogItem, uncoveredGaps } from '../path/suggest.js'
import { levelLabel } from '../evidence/levels.js'
import '../path.css'

const T = {
  ar: {
    planned: 'ميزة مخطط لها', title: 'مسار تعلم مقترح',
    // Task 24: the one-line summary shown while the path is closed.
    show: 'اعرض', hide: 'أخفِ', stepsFor: n => `${n} ${n === 1 ? 'خطوة مقترحة' : 'خطوات مقترحة'} لمسار`, noGapShort: 'لا فجوة ظاهرة لمسار',
    intro: 'هذه نسخة أولية من ميزة مخطط لها للمرحلة القادمة. تأتي الاقتراحات من قائمة صغيرة يبنيها الفريق ويراجعها بنفسه داخل الموقع، ولا يُجلب شيء من أي خدمة خارجية. كل اقتراح يذكر الفجوة التي يسدّها.',
    field: 'المجال الذي تريده', needs: 'ما يتطلبه هذا المجال منك',
    status: { sufficient: 'دليل كافٍ', limited: 'دليل محدود', missing: 'لا يوجد دليل في سجلك' },
    noGap: 'لا توجد فجوة ظاهرة لهذا المجال: في سجلك دليل كافٍ على كل ما يتطلبه. لا نقترح شيئًا.',
    nothing: 'لا يوجد في القائمة بعد ما يسدّ:',
    steps: 'خطوات مقترحة', closes: 'يسدّ', needsFirst: 'يحتاج أولًا', why: 'لماذا يظهر هذا؟',
    noProvider: 'مثال مختلق بلا مزوّد حقيقي', illustrative: 'مثال توضيحي', reviewed: 'راجعه الفريق', source: 'مصدر هذا البند',
    kind: { 'university-course': 'مقرر جامعي', course: 'دورة', certificate: 'شهادة' },
    level: { intro: 'مستوى تمهيدي', intermediate: 'مستوى متوسط', advanced: 'مستوى متقدم' },
    order: 'الترتيب بقواعد مكتوبة: ما تستوفي متطلباته أولًا، ثم ما يسدّ قدرة غير موجودة، ثم المستوى الأسهل. لا توجد درجات.',
  },
  en: {
    planned: 'Planned feature', title: 'Suggested learning path',
    // Task 24: the one-line summary shown while the path is closed.
    show: 'Show', hide: 'Hide', stepsFor: n => `${n} suggested ${n === 1 ? 'step' : 'steps'} for`, noGapShort: 'No visible gap for',
    intro: 'This is an early version of a feature planned for the next phase. Suggestions come from a small list the team builds and reviews itself, inside the site; nothing is fetched from any outside service. Every suggestion names the gap it closes.',
    field: 'The field you want', needs: 'What this field needs from you',
    status: { sufficient: 'Enough evidence', limited: 'Limited evidence', missing: 'No evidence in your record' },
    noGap: 'No visible gap for this field: your record has enough evidence for everything it requires. We suggest nothing.',
    nothing: 'The list has nothing yet that closes:',
    steps: 'Suggested steps', closes: 'Closes', needsFirst: 'Needs first', why: 'Why is this here?',
    noProvider: 'Invented example, no real provider', illustrative: 'Illustrative example', reviewed: 'Reviewed by the team', source: 'Source of this item',
    kind: { 'university-course': 'University course', course: 'Course', certificate: 'Certificate' },
    level: { intro: 'Introductory level', intermediate: 'Intermediate level', advanced: 'Advanced level' },
    order: 'Ordered by written rules: what you meet the prerequisites for first, then what closes a missing capability, then the easier level. There is no score.',
  },
}

const fieldForGoal = goal => (PATH_FIELDS.find(field => goal && field.goals?.includes(goal)) || PATH_FIELDS[0]).id

export default function LearningPath({ lang, skills, goal, takenCourses = [] }) {
  const t = T[lang]
  const [fieldId, setFieldId] = useState(() => fieldForGoal(goal))
  useEffect(() => { setFieldId(fieldForGoal(goal)) }, [goal])
  const gap = useMemo(() => computeGap(skills, fieldId), [skills, fieldId])
  const suggestions = useMemo(() => suggestPath(gap, undefined, { skills, takenCourses }), [gap, skills, takenCourses])
  const uncovered = uncoveredGaps(gap, suggestions)
  const label = (ids) => ids.map(id => gap.requirements.find(r => r.capability === id)?.labels[lang] || id).join(lang === 'ar' ? '، ' : ', ')
  const [open, setOpen] = useState(false)
  const fieldTitle = PATH_FIELDS.find(field => field.id === fieldId)?.title[lang] || ''
  const summary = suggestions.length ? `${t.stepsFor(suggestions.length)} ${fieldTitle}` : !gap.hasGap ? `${t.noGapShort} ${fieldTitle}` : ''
  return <section className="panel learning-path" data-testid="learning-path" aria-labelledby="learning-path-title">
    <details className="learning-path-details" data-testid="learning-path-details" open={open} onToggle={e => setOpen(e.currentTarget.open)}>
    <summary className="learning-path-head">
      <span className="path-badge" data-testid="path-planned">{t.planned}</span>
      <h3 id="learning-path-title">{t.title}</h3>
      {summary && <span className="path-summary" data-testid="path-summary">{summary}</span>}
      <span className="path-toggle" aria-hidden="true">{open ? t.hide : t.show}</span>
    </summary>
    <p>{t.intro}</p>
    <label className="path-field"><span>{t.field}</span>
      <select value={fieldId} onChange={e => setFieldId(e.target.value)} data-testid="path-field">
        {PATH_FIELDS.map(field => <option key={field.id} value={field.id}>{field.title[lang]}</option>)}
      </select>
    </label>
    <h4>{t.needs}</h4>
    <ul className="path-gap" data-testid="path-gap">
      {gap.requirements.map(r => <li key={r.capability} data-capability={r.capability} data-status={r.status}>
        <strong>{r.labels[lang]}</strong>: {t.status[r.status]}{r.status !== 'missing' ? ` (${levelLabel(r.level, lang)})` : ''}
      </li>)}
    </ul>
    {!gap.hasGap && <p className="path-no-gap" data-testid="path-no-gap" role="status">{t.noGap}</p>}
    {gap.hasGap && uncovered.length > 0 && <p data-testid="path-uncovered">{t.nothing} {uncovered.map(r => r.labels[lang]).join(lang === 'ar' ? '، ' : ', ')}</p>}
    {suggestions.length > 0 && <>
      <h4>{t.steps}</h4>
      <p className="path-order">{t.order}</p>
      <ol className="path-suggestions">
        {suggestions.map(s => {
          const item = catalogItem(s.itemId)
          return <li key={s.itemId} className="path-suggestion" data-testid="path-suggestion" data-item={s.itemId}>
            <div className="path-suggestion-head">
              <strong>{item.title[lang]}</strong>
              {s.status === 'illustrative' ? <span className="path-badge illustrative">{t.illustrative}</span> : <span className="path-badge">{t.reviewed}</span>}
            </div>
            <p className="path-meta">{t.kind[item.kind]}{item.courseCode ? <> · <span dir="ltr">{item.courseCode}</span></> : null} · {/Illustrative pilot/.test(item.provider) ? t.noProvider : item.provider} · {t.level[item.level]}</p>
            <p>{t.closes}: {label(s.closes)}{!s.prerequisitesMet && <> · <span className="path-prereq">{t.needsFirst}: {label(s.missingPrerequisites)}</span></>}</p>
            <details>
              <summary>{t.why}</summary>
              <p>{s.reason[lang]}</p>
              <p className="path-source">{t.source}: <span lang="en" dir="ltr">{item.sourceNote}</span>{item.providerUrl ? <> · <span dir="ltr">{item.providerUrl}</span></> : null}</p>
            </details>
          </li>
        })}
      </ol>
    </>}
    </details>
  </section>
}
