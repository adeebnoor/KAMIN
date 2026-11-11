import {describe,it,expect} from 'vitest'
import {hostingConfig} from '../scripts/hosting-config.mjs'
import {pageHref} from '../public/site-content.js'
import {readFileSync} from 'node:fs'
import {securityHeaders} from '../scripts/security-headers.mjs'
describe('portable static hosting',()=>{
 it('retains existing Render URLs and requires a deliberate Cloudflare canonical origin',()=>{
  expect(hostingConfig({})).toEqual({origin:'https://kamin-12mf.onrender.com',documentUrls:'html'})
  expect(()=>hostingConfig({CF_PAGES:'1'})).toThrow('SITE_ORIGIN')
  expect(hostingConfig({CF_PAGES:'1',SITE_ORIGIN:'https://example.edu/'})).toEqual({origin:'https://example.edu',documentUrls:'clean'})
 })
 it('rejects origins that could corrupt metadata or cross the origin boundary',()=>{
  for(const origin of ['http://example.edu','https://user:secret@example.edu','https://example.edu/path','https://example.edu?q=1','https://example.edu#fragment'])expect(()=>hostingConfig({SITE_ORIGIN:origin})).toThrow()
  expect(()=>hostingConfig({SITE_URL_STYLE:'unknown'})).toThrow()
 })
 it('uses Cloudflare extensionless links without dropping language, query intent or anchors',()=>{
  expect(pageHref('/ar/guide.html?lang=ar#ar-query','en','clean')).toBe('/en/guide#ar-query')
  expect(pageHref('/en/index.html?view=knowledge','ar','clean')).toBe('/ar/?view=knowledge')
  expect(pageHref('/en/pdpl','ar','clean')).toBe('/ar/pdpl')
  expect(pageHref('guide.html','en','html')).toBe('/en/guide.html')
 })
})

// Task 16: the browser may only connect to the site itself. Every hosting config keeps
// connect-src 'self', so even a stray outside call is refused by the browser.
const connectSrc=csp=>{const m=/(?:^|;)\s*connect-src\s+([^;"]+)/.exec(csp);return m?m[1].trim():null}
describe('Content-Security-Policy keeps connect-src to the site itself',()=>{
 it('render.yaml',()=>{
  const yaml=readFileSync(new URL('../render.yaml',import.meta.url),'utf8')
  const policies=[...yaml.matchAll(/Content-Security-Policy[\s\S]*?value:\s*"([^"]+)"/g)].map(m=>m[1])
  expect(policies.length).toBeGreaterThan(0)
  for(const csp of policies)expect(connectSrc(csp)).toBe("'self'")
 })
 it('vercel.json',()=>{
  const config=JSON.parse(readFileSync(new URL('../vercel.json',import.meta.url),'utf8'))
  const policies=config.headers.flatMap(h=>h.headers).filter(h=>h.key==='Content-Security-Policy').map(h=>h.value)
  expect(policies.length).toBeGreaterThan(0)
  for(const csp of policies)expect(connectSrc(csp)).toBe("'self'")
 })
 it('the headers written into the built site (_headers and each page’s meta tag)',()=>{
  expect(connectSrc(securityHeaders['Content-Security-Policy'])).toBe("'self'")
 })
})
