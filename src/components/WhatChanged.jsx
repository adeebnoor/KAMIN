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
  if(change.type==='withdraw-analyze'){
    items.push(lang==='ar'? `أزيل ${change.courses} مقررًا و${change.skills} قدرة مشتقة من السجل من الحساب الحالي.` : `${change.courses} course(s) and ${change.skills} derived capability/capabilities were removed from the current calculation.`)
    items.push(lang==='ar'?'أحكام الملاءمة التي تعتمد على هذه الأدلة أُعيد حسابها فورًا.':'Judgments that depended on that evidence were immediately recomputed.')
    // Supervisor UX fix (Oct 25): say plainly what was removed with the record and what stayed.
    items.push(lang==='ar'?'حُذف معها: مراجعات التوصيات والمهام التطبيقية والأدلة التطبيقية المصرّح بها والاعتمادات المستوردة المرتبطة بالسجل.':'Removed with it: recommendation reviews, applied tasks, self-declared projects and imported credentials tied to the record.')
    items.push(lang==='ar'?'بقي كما هو: اهتماماتك وتفضيلاتك وهدفك واختيار الحفظ على هذا الجهاز. يمكنك رفع سجلك من جديد في أي وقت.':'Kept as they were: your interests, preferences, goal and device-saving choice. You can upload your record again at any time.')
  }
  // Sentences are written by the lazily loaded recompute module (Task 04), in both languages.
  if(['recompute','withdraw-analyze'].includes(change.type)) items.push(...(change.sentences?.[lang]||[]))
  if(change.type==='withdraw-insight'){
    items.push(lang==='ar'? `أزيلت ${change.preferences} تفضيلات مصرح بها وأُلغي الهدف المختار من ملفك.` : `${change.preferences} declared preference(s) and the selected goal were removed from your profile.`)
    items.push(lang==='ar'?'الأدلة الأكاديمية بقيت كما هي؛ الذي تغير هو سياق التخصيص فقط.':'Academic evidence remains unchanged; only personalization context changed.')
  }
  return <div className="what-changed" data-testid="what-changed" role="region" aria-label={title[lang]} aria-live="polite"><div><Sparkles size={18}/><strong>{title[lang]}</strong></div>{items.map((item,i)=><p key={i}><Check size={15}/>{item}</p>)}</div>
}
