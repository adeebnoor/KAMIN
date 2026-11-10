// Grade normalisation shared by the inference engine, provenance and evidence levels.
const ARABIC_GRADES = new Map([
  ['أ+','A+'],['أ','A'],['ب+','B+'],['ب','B'],['ج+','C+'],['ج','C'],['د+','D+'],['د','D'],
  ['هـ','F'],['ه','F'],['ح','W'],['م','I'],
])
export const normalizeGrade = (grade) => {
  const raw=String(grade || '').trim().replace(/\s+/g,'').toUpperCase()
  return ARABIC_GRADES.get(raw) || raw
}
