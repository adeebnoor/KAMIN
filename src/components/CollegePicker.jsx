import { COLLEGES, normalizeCollege, collegeHasMap } from '../catalog/colleges.js'

// Task 04: the student's college selects the approved course map. null = not chosen: we ask,
// never assume FCIT. Loaded lazily to keep the initial bundle within budget.
export default function CollegePicker({ lang, college, onChange, testId='college-picker' }) {
  const id=`kamin-college-${testId}`
  return <div className="college-picker" data-testid={testId}><label htmlFor={id}>{lang==='ar'?'كليتك':'Your college'}</label><select id={id} value={college||''} onChange={e=>onChange(normalizeCollege(e.target.value))}><option value="">{lang==='ar'?'اختر كليتك':'Choose your college'}</option>{COLLEGES.map(c=><option key={c.id} value={c.id}>{c.labels[lang]}</option>)}</select>
    {!college&&<small>{lang==='ar'?'لن نفترض كليتك؛ بدونها لا تنتج المقررات قدرات.':'We never assume your college; without it, courses create no capability.'}</small>}
    {college&&!collegeHasMap(college)&&<small className="college-no-map">{lang==='ar'?'لا خريطة مقررات معتمدة لهذه الكلية بعد، فلا تنتج مقرراتها قدرات.':'This college has no approved course map yet, so its courses create no capability.'}</small>}
  </div>
}
