// Colleges a student can belong to (Task 04). Each college has its own approved course map;
// only FCIT has one today (Task 01). Science and Medicine have none yet, so their courses create
// no capability. Do not invent maps for them. `null` means "not chosen": ask the student and
// never assume FCIT.
export const COLLEGES = Object.freeze([
  { id: 'FCIT', labels: { ar: 'كلية الحاسبات وتقنية المعلومات', en: 'Faculty of Computing and Information Technology' }, hasApprovedMap: true },
  { id: 'SCI', labels: { ar: 'كلية العلوم', en: 'Faculty of Science' }, hasApprovedMap: false },
  { id: 'MED', labels: { ar: 'كلية الطب', en: 'Faculty of Medicine' }, hasApprovedMap: false },
])

export const COLLEGE_IDS = COLLEGES.map(c => c.id)
export const normalizeCollege = value => COLLEGE_IDS.includes(value) ? value : null
export const collegeById = id => COLLEGES.find(c => c.id === id) || null
export const collegeHasMap = id => collegeById(id)?.hasApprovedMap === true
export const collegeLabel = (id, lang = 'ar') => collegeById(id)?.labels[lang] || null
