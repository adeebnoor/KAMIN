// Task 12 · technical terms live here only: a closed "Technical details" block under plain text.
export default function TechDetails({ lang, children }) {
  return <details className="tech-details"><summary>{lang === 'ar' ? 'تفاصيل تقنية' : 'Technical details'}</summary><div>{children}</div></details>
}
