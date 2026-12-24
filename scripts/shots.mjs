import { chromium } from 'playwright'
const b = await chromium.launch()
const variants = [
  { name: 'desktop-en', w: 1440, h: 900, scale: 2, lang: 'en' },
  { name: 'desktop-ar', w: 1440, h: 900, scale: 2, lang: 'ar' },
  { name: 'mobile-en', w: 390, h: 844, scale: 3, lang: 'en' },
  { name: 'mobile-ar', w: 390, h: 844, scale: 3, lang: 'ar' }
]
for (const v of variants) {
  let ok = false
  for (let attempt = 0; attempt < 4 && !ok; attempt++) {
    const ctx = await b.newContext({ viewport: { width: v.w, height: v.h }, deviceScaleFactor: v.scale, isMobile: v.w < 500, hasTouch: v.w < 500 })
    const p = await ctx.newPage()
    const bad = []
    p.on('response', (r) => { if (r.status() >= 400) bad.push(`${r.status()} ${r.url()}`) })
    await p.goto('https://tint-6i2.pages.dev/', { waitUntil: 'networkidle' })
    await p.evaluate(() => document.fonts.ready)
    if (v.lang === 'ar') await p.getByRole('button', { name: 'التبديل للعربية' }).click({ timeout: 2000 }).catch(() => {})
    await p.waitForTimeout(1000)
    const styled = await p.evaluate(() => document.styleSheets.length > 0 && getComputedStyle(document.body).fontFamily.includes('Archivo'))
    if (styled) {
      await p.locator('input[placeholder]').last().fill(v.lang === 'ar' ? 'هوية المتجر' : 'Store identity')
      await p.getByRole('button', { name: /Save palette|احفظ البالِت/ }).click({ timeout: 4000 }).catch(() => {})
      await p.waitForTimeout(1400)
    }
    if (bad.length === 0 && styled) {
      await p.screenshot({ path: `/downloads/tint-${v.name}.png`, fullPage: v.w < 500 })
      console.log(v.name, 'ok on attempt', attempt + 1)
      ok = true
    } else {
      console.log(v.name, 'retry', attempt + 1, 'bad:', bad.join(','), 'styled:', styled)
      await p.waitForTimeout(3000)
    }
    await ctx.close()
  }
}
await b.close()
