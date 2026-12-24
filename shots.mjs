import { chromium } from 'playwright'
const b = await chromium.launch()
const variants = [
  { name: 'desktop-en', w: 1440, h: 900, scale: 2, lang: 'en' },
  { name: 'desktop-ar', w: 1440, h: 900, scale: 2, lang: 'ar' },
  { name: 'mobile-en', w: 390, h: 844, scale: 3, lang: 'en' },
  { name: 'mobile-ar', w: 390, h: 844, scale: 3, lang: 'ar' }
]
for (const v of variants) {
  const ctx = await b.newContext({ viewport: { width: v.w, height: v.h }, deviceScaleFactor: v.scale, isMobile: v.w < 500, hasTouch: v.w < 500 })
  const p = await ctx.newPage()
  const bad = []
  p.on('response', (r) => { if (r.status() >= 400) bad.push(`${r.status()} ${r.url()}`) })
  await p.goto('https://tint-6i2.pages.dev/', { waitUntil: 'networkidle' })
  await p.evaluate(() => document.fonts.ready)
  if (v.lang === 'ar') await p.getByRole('button', { name: 'التبديل للعربية' }).click({ timeout: 2000 }).catch(() => {})
  await p.waitForTimeout(1200)
  await p.screenshot({ path: `/downloads/tint-${v.name}.png`, fullPage: v.w < 500 })
  console.log(v.name, 'failed:', bad.length ? bad.join(',') : 'none')
  await ctx.close()
}
await b.close()
