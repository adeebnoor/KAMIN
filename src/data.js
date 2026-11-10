import { deriveCourseSkillMap } from './catalog/fcit.js'

// Official FCIT Catalog 2024-25 codes. CPIT-260 (Operating Systems) is included on
// purpose: it is a real course with no capability mapping, so the demo shows the
// "insufficient evidence → infer nothing" case next to the mapped ones.
export const demoCourses = [
  { code: 'CPIT-250', name: { ar: 'تحليل وتصميم النظم', en: 'System Analysis & Design' }, grade: 'A', source: 'demo' },
  { code: 'CPIT-251', name: { ar: 'هندسة البرمجيات (1)', en: 'Software Engineering (I)' }, grade: 'B+', source: 'demo' },
  { code: 'CPIT-240', name: { ar: 'قواعد البيانات (1)', en: 'Databases (I)' }, grade: 'B', source: 'demo' },
  { code: 'CPIS-334', name: { ar: 'مقدمة في إدارة مشاريع البرمجيات', en: 'Introduction to Software Project Management' }, grade: 'A-', source: 'demo' },
  { code: 'STAT-110', name: { ar: 'الإحصاء العام (1)', en: 'General Statistics (1)' }, grade: 'B+', source: 'demo' },
  { code: 'CPIT-499', name: { ar: 'مشروع التخرج (2)', en: 'Senior Project (II)' }, grade: 'A', source: 'demo' },
  { code: 'CPIT-260', name: { ar: 'أنظمة التشغيل', en: 'Operating Systems' }, grade: 'B+', source: 'demo' },
]

export const skills = {
  testing: {id:'testing',labels:{ar:'تصميم وتنفيذ اختبارات البرمجيات',en:'Software test design and execution'}},
  'db-operations': {id:'db-operations',labels:{ar:'تشغيل قواعد البيانات واستعادتها',en:'Database operations and recovery'}},
  'web-development': {id:'web-development',labels:{ar:'تطوير واجهات الويب',en:'Web interface development'}},
  'systems-analysis': {id:'systems-analysis',labels:{ar:'تحليل النظم وسير العمل',en:'Systems and workflow analysis'}},
  requirements: { id: 'requirements', labels: { ar: 'تحليل المتطلبات', en: 'Requirements analysis' } },
  software: { id: 'software', labels: { ar: 'هندسة البرمجيات', en: 'Software engineering' } },
  database: { id: 'database', labels: { ar: 'قواعد البيانات', en: 'Databases' } },
  project: { id: 'project', labels: { ar: 'إدارة المشاريع', en: 'Project management' } },
  statistics: { id: 'statistics', labels: { ar: 'التحليل الكمي', en: 'Quantitative analysis' } },
  cyber: { id: 'cyber', labels: { ar: 'أساسيات الأمن السيبراني', en: 'Cybersecurity fundamentals' } },
  'ai-work': { id: 'ai-work', labels: { ar: 'توظيف الذكاء الاصطناعي في العمل', en: 'AI use at work' } },
}

/*
 * Derived from src/catalog/fcit-2024-25.json (official FCIT Catalog 2024-25). Edit the
 * catalog file, not this export. Production use still requires the department-approved
 * course-to-learning-outcome mapping (BRD FR-14/FR-15): every outcome is 'proposed' until
 * reviewed. Unknown codes and official courses with no capability never create skills.
 */
export const courseSkillMap = deriveCourseSkillMap()

export const opportunities = [
  {
    id: 'ba',
    title: { ar: 'أساسيات تحليل الأعمال', en: 'Business Analysis Foundations' },
    provider: 'مثال توضيحي · Illustrative pilot',
    duration: { ar: '6 أسابيع', en: '6 weeks' },
    cost: { ar: 'تقديرية', en: 'Illustrative' },
    goals: ['management', 'product'],
    requires: ['requirements'],
    teaches: ['requirements'],
    outcome: { ar: 'صياغة احتياج أعمال واضح وتحويله إلى متطلبات قابلة للتنفيذ.', en: 'Turn a business need into clear, actionable requirements.' },
  },
  {
    id: 'sql',
    title: { ar: 'SQL للمحللين', en: 'SQL for Analysts' },
    provider: 'مثال توضيحي · Illustrative pilot',
    duration: { ar: '5 أسابيع', en: '5 weeks' },
    cost: { ar: 'تقديرية', en: 'Illustrative' },
    goals: ['data', 'product'],
    requires: [],
    teaches: ['database'],
    outcome: { ar: 'بناء تقرير أسبوعي آلي بالاعتماد على استعلامات SQL.', en: 'Build an automated weekly report using SQL queries.' },
  },
  {
    id: 'capm',
    title: { ar: 'CAPM — تأسيس إدارة المشاريع', en: 'CAPM — Project Management Foundation' },
    provider: 'PMI',
    duration: { ar: 'بحسب المزود والاستعداد', en: 'Depends on provider and readiness' },
    cost: { ar: 'راجع المزود', en: 'See provider' },
    goals: ['management'],
    requires: [],
    teaches: ['project'],
    outcome: { ar: 'بناء أساس منهجي في مفاهيم وممارسات إدارة المشاريع.', en: 'Build a structured foundation in project-management concepts and practices.' },
  },
  {
    id: 'pmp',
    title: { ar: 'PMP — محترف إدارة المشاريع', en: 'PMP — Project Management Professional' },
    provider: 'PMI',
    duration: { ar: 'حسب الأهلية والاستعداد', en: 'Depends on eligibility and readiness' },
    cost: { ar: 'راجع PMI', en: 'See PMI' },
    goals: ['management'],
    requires: ['project'],
    teaches: [],
    outcome: { ar: 'الاستعداد لشهادة مهنية متقدمة بعد استيفاء متطلبات الأهلية الرسمية.', en: 'Prepare for an advanced professional credential after meeting official eligibility requirements.' },
    formalGate: {
      id: 'PMI-PMP-EXPERIENCE',
      text: { ar: 'لحامل البكالوريوس: 36 شهرًا من خبرة قيادة المشاريع و35 ساعة تدريب بحسب قاعدة BRD الحالية.', en: 'For a bachelor’s degree holder: 36 months of project leadership experience and 35 hours of training under the current BRD rule.' },
      source: 'https://www.pmi.org/certifications/project-management-pmp',
      reviewed: '2026-09-26',
      alternative: { ar: 'ابدأ بمسار تحليل الأعمال أو CAPM، ثم أعد تقييم PMP بعد اكتساب الخبرة.', en: 'Start with business analysis or CAPM, then reassess PMP after gaining experience.' }
    },
  },
  {
    id: 'cyber-foundations',
    title: { ar: 'أساسيات الأمن السيبراني', en: 'Cybersecurity Foundations' },
    provider: 'مثال توضيحي · Illustrative pilot',
    duration: { ar: '7 أسابيع', en: '7 weeks' },
    cost: { ar: 'تقديرية', en: 'Illustrative' },
    goals: ['cyber'],
    requires: [],
    teaches: ['cyber'],
    outcome: { ar: 'فهم أساسيات حماية الأنظمة والبيانات وتطبيق ضوابط أولية.', en: 'Understand core system/data protection concepts and apply baseline controls.' },
  },
]
