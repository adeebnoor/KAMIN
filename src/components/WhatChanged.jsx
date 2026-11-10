import { Check, Sparkles } from 'lucide-react'

// Plain-language summary after an upload, approval, edit (Task 04 recompute) or consent
// withdrawal. Moved out of App.jsx (Task 05) and loaded lazily: it only renders after a change.
export default function WhatChanged({change,lang}){
  if(!change) return null
  const title={
    recompute:{ar:'ما الذي تغيّر بعد التعديل؟',en:'What changed after your edit?'},
    upload:{ar:'ما الذي تغيّر بعد الإيداع؟',en:'What changed after deposit?'},
    approve:{ar:'ما الذي تغيّر بعد الاعتماد؟',en:'What changed after approval?'},
    'withdraw-analyze':{ar:'ما الذي تغيّر بعد سحب موافقة السجل؟',en:'What changed after transcript-consent withdrawal?'},
    'withdraw-insight':{ar:'ما الذي تغيّر بعد سحب موافقة البصمة؟',en:'What changed after profile-consent withdrawal?'},
    'withdraw-digital':{ar:'ما الذي تغيّر بعد سحب موافقة النشاط الرقمي؟',en:'What changed after digital-analysis consent withdrawal?'},
    'withdraw-advisor':{ar:'ما الذي تغيّر بعد سحب الموافقة؟',en:'What changed after withdrawing consent?'},
    'withdraw-research':{ar:'ما الذي تغيّر بعد سحب الموافقة؟',en:'What changed after withdrawing consent?'},
    'delete-item':{ar:'ما الذي حُذف؟',en:'What was deleted?'},
    grant:{ar:'مُنحت الموافقة',en:'Consent granted'},
  }[change.type]||{ar:'ما الذي تغيّر؟',en:'What changed?'}
  const items=[]
  if(change.type==='upload'){
    items.push(lang==='ar'? `${change.recognized} مقرر تم التعرف عليه؛ ${change.mapped} منها لها ربط قدرات محكوم حاليًا.` : `${change.recognized} courses were recognized; ${change.mapped} currently have governed capability mappings.`)
    if(change.rejected) items.push(lang==='ar'? `${change.rejected} سطر بقي للمراجعة ولم يدخل الحكم.` : `${change.rejected} row(s) remain for review and do not enter judgment.`)
  }
  if(change.type==='approve'){
    items.push(lang==='ar'? `أصبح ${change.courses} مقررًا جزءًا من سجل الأدلة المعتمد.` : `${change.courses} course(s) are now part of the approved evidence record.`)
    items.push(lang==='ar'? `أُنشئت ${change.skills} قدرة مدعومة بالدليل من الروابط المحكومة فقط.` : `${change.skills} evidence-backed capability/capabilities were created from governed mappings only.`)
  }
  // Recompute (Task 04) and data-control (Task 06) operations carry their own bilingual sentences:
  // what was deleted, which capabilities dropped, which judgments were recomputed, what stayed.
  if(change.sentences) items.push(...(change.sentences[lang]||[]))
  return <div className="what-changed" data-testid="what-changed" role="region" aria-label={title[lang]} aria-live="polite"><div><Sparkles size={18}/><strong>{title[lang]}</strong></div>{items.map((item,i)=><p key={i}><Check size={15}/>{item}</p>)}</div>
}
