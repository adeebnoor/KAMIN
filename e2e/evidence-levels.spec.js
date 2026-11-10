import {test,expect} from '@playwright/test'
import { openView, openOtherOptions } from './nav.js'

// Task 02: capabilities show an ordinal evidence level with reasons, never a percentage, and a
// hand-typed course waits for a document instead of creating a capability.

async function openSkills(page){
 await openView(page,'مهاراتي')
}

test('capability cards show level and why, academic and practical separately, and no percentage',async({page})=>{
 await page.goto('/ar/')
 await page.getByRole('button',{name:/افتح مساحة العمل/}).first().click()
 await page.getByRole('dialog').getByRole('button',{name:/جرّب المثال التوضيحي/}).click()
 // Task 03: the review screen states the principle before approval.
 await expect(page.getByTestId('course-evidence-principle')).toHaveText('درجة المقرر قرينة على مخرج تعلم متوقع، وليست ضمانًا لإتقانه. يختلف مستوى الدليل حسب الدرجة ونوع التقييم.')
 await page.getByRole('checkbox',{name:/أوافق صراحةً/}).check()
 await page.getByRole('button',{name:/أعتمد السجل/}).last().click()
 await openSkills(page)
 const cards=page.locator('.skill-card')
 await expect(cards.first()).toBeVisible()
 const count=await cards.count()
 expect(count).toBe(5)
 for(let i=0;i<count;i++){
  const card=cards.nth(i)
  await expect(card).toHaveAttribute('data-evidence-level',/^(strong|moderate|limited)$/)
  await expect(card).toContainText('قرينة لا ضمان')
  await expect(card.getByTestId('course-evidence-principle')).toContainText('وليست ضمانًا لإتقانه')
  await expect(card).toContainText('مدعوم أكاديميًا')
  await expect(card.getByTestId('practical-basis')).toContainText('لا دليل عملي مُراجَع بعد')
  await expect(card.locator('.evidence-why').first()).toContainText(/^قرينة (قوية|متوسطة|محدودة): /)
  // The demo course map is still proposed, so the reason names it.
  await expect(card.locator('.evidence-why').first()).toContainText('ربط المقرر مقترح ولم يعتمده القسم بعد')
 }
 const text=await page.locator('.capability-list').innerText()
 expect(text).not.toMatch(/\d\s*%|٪/)
 expect(text).not.toMatch(/urn:kamin:/)
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
})

test('a hand-typed mapped course creates no capability and waits for a document',async({page})=>{
 await page.goto('/ar/')
 await page.getByRole('button',{name:/افتح مساحة العمل/}).first().click()
 // Task 10: manual entry is under "Other options".
 await openOtherOptions(page)
 await page.getByRole('button',{name:'أدخل المقررات يدويًا'}).click()
 await page.getByRole('button',{name:/إضافة مقرر يدويًا/}).click()
 await page.getByLabel('رمز المقرر').fill('CPIT-240')
 await page.getByLabel('اسم المقرر').fill('Databases')
 await page.getByLabel('الدرجة').fill('A')
 await page.getByRole('button',{name:'حفظ'}).click()
 await expect(page.locator('.mapping-badge.pending')).toContainText('بانتظار مستند أو مراجعة')
 // Task 04: the college is never assumed; the student chooses it before approval.
 await page.getByTestId('college-picker').getByRole('combobox').selectOption('FCIT')
 await page.getByRole('checkbox',{name:/أوافق صراحةً/}).check()
 await page.getByRole('button',{name:/أعتمد السجل/}).click()
 await expect(page.getByTestId('awaiting-evidence').first()).toContainText('CPIT-240')
 await openSkills(page)
 await expect(page.locator('.skill-card')).toHaveCount(0)
 await expect(page.getByTestId('awaiting-evidence')).toContainText('قواعد البيانات')
})

test('the methodology page states that a course grade is a clue, not a guarantee (Task 03)',async({page})=>{
 await page.goto('/en/methodology.html')
 await expect(page.locator('[data-course-evidence-principle]:visible')).toHaveText('A course grade is a clue to an expected learning outcome, not a guarantee of mastery. The evidence level depends on the grade and the type of assessment.')
 await page.goto('/ar/methodology.html')
 await expect(page.locator('[data-course-evidence-principle]:visible')).toContainText('وليست ضمانًا لإتقانه')
})
