import {test,expect} from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { openView } from './nav.js'

// Task 13: compact tokens must not break any screen: no horizontal scroll at 360px on any app
// screen, and contrast passes axe (WCAG 2 AA) on the main screens.
test.use({viewport:{width:360,height:740}})
const noSideScroll=async(page,label)=>{
 await page.waitForTimeout(150)
 const sizes=await page.evaluate(()=>{const wrap=document.querySelector('.app-content-wrap');return {doc:[document.documentElement.scrollWidth,document.documentElement.clientWidth],wrap:wrap?[wrap.scrollWidth,wrap.clientWidth]:[0,0]}})
 expect(sizes.doc[0],`${label}: page`).toBeLessThanOrEqual(sizes.doc[1])
 expect(sizes.wrap[0],`${label}: app content`).toBeLessThanOrEqual(sizes.wrap[1])
}
const contrast=async(page,label)=>{
 const results=await new AxeBuilder({page}).withTags(['wcag2aa']).include('.app-overlay').analyze()
 expect(results.violations.filter(v=>v.id==='color-contrast').flatMap(v=>v.nodes.map(n=>n.target.join(' '))),`${label}: contrast`).toEqual([])
}

test('no horizontal scroll at 360px on any app screen, and contrast passes',async({page})=>{
 await page.goto('/ar/')
 await noSideScroll(page,'landing')
 await page.getByRole('button',{name:/افتح مساحة العمل/}).first().click()
 await noSideScroll(page,'start'); await contrast(page,'start')
 await page.getByRole('dialog').getByRole('button',{name:'جرّب المثال التوضيحي',exact:true}).click()
 await noSideScroll(page,'review')
 await page.getByRole('checkbox',{name:/أوافق صراحةً/}).check()
 await page.getByRole('button',{name:/أعتمد السجل/}).last().click()
 await expect(page.locator('.capability-list')).toBeVisible()
 await noSideScroll(page,'dashboard'); await contrast(page,'dashboard')
 await page.locator('.capability-row').first().click()
 await noSideScroll(page,'dashboard with evidence open')
 for(const name of ['فرصي','الدورات','المقارنة','شبكتي ومساعدي','اهتماماتي وهدفي','بياناتي','الخصوصية','سجل الاستخدام','مستكشف المعرفة']){
  await openView(page,name)
  await noSideScroll(page,name)
 }
 await openView(page,'الخصوصية'); await contrast(page,'privacy')
 await openView(page,'فرصي'); await contrast(page,'matches')
})
