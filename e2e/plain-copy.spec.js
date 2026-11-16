import {test,expect} from '@playwright/test'
import { openView, reloadLanding, forEachPrivacySection } from './nav.js'
import { TECHNICAL_TERMS } from '../src/content/plainTerms.js'

// Task 12: the start, review, dashboard and My data screens show no developer terms outside a
// closed "Technical details" block (closed <details> content is not part of innerText).
const visibleText=page=>page.locator('.app-overlay').innerText()
async function expectPlain(page,label){
 await page.waitForTimeout(150)
 const text=await visibleText(page)
 for(const term of TECHNICAL_TERMS) expect(text,`${label} shows "${term}"`).not.toContain(term)
}
for(const lang of ['ar','en']){
 const t=lang==='ar'
  ?{open:/افتح مساحة العمل/,demo:'جرّب المثال التوضيحي',consent:/أوافق صراحةً/,approve:/أعتمد السجل/,data:'بياناتي',privacy:'الخصوصية',audit:'سجل الاستخدام',details:'تفاصيل تقنية'}
  :{open:/Open workspace/,demo:'Try synthetic demo',consent:/I explicitly consent/,approve:/Approve transcript/,data:'My data',privacy:'Privacy',audit:'Usage log',details:'Technical details'}
 test(`${lang}: four screens speak plainly; technical terms only inside "Technical details"`,async({page})=>{
  await page.goto(`/${lang}/`)
  await page.getByRole('button',{name:t.open}).first().click()
  await expectPlain(page,'start')
  await page.getByRole('dialog').getByRole('button',{name:t.demo,exact:true}).click()
  await expectPlain(page,'review')
  await page.getByRole('checkbox',{name:t.consent}).check()
  await page.getByRole('button',{name:t.approve}).last().click()
  await expect(page.locator('.capability-list')).toBeVisible()
  await expectPlain(page,'dashboard')
  await openView(page,t.data); await expectPlain(page,'my data')
  // Task 27: the privacy page folds its blocks into five sections; each one is read open, as before the whole page was.
  await openView(page,t.privacy); await forEachPrivacySection(page,async id=>{if(id==='backup')await expect(page.getByTestId('credential-import')).toBeVisible();await expectPlain(page,`privacy: ${id}`)})
  // the technical explanation is still there, one click away
  const details=page.locator('[data-privacy-section][open] .tech-details').first()
  await details.locator('summary').click()
  await expect(details).toContainText(/JSON-LD|AES-GCM|IndexedDB/)
  await reloadLanding(page)
  await page.getByRole('button',{name:t.open}).first().click()
  await openView(page,t.audit); await expectPlain(page,'usage log')
 })
}
