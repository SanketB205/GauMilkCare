import { test, expect } from '@playwright/test'
const pages = [
  '/',
  '/milk',
  '/milk/morning0',
  '/cows',
  '/cows/c0',
  '/pregnancy',
  '/pregnancy/p1',
  '/pregnancy?reminders=all',
  '/notifications',
  '/reports',
  '/profile',
  '/settings',
  '/register',
  '/forgot-password',
  '/reset-password',
  '/login',
]
for (const lang of ['en', 'hi', 'mr']) {
  test('routes and layout · ' + lang, async ({ page }) => {
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (m) => {
      if (['warning', 'error'].includes(m.type())) errors.push(m.text().slice(0, 160))
    })
    await page.addInitScript((l) => localStorage.setItem('gau.language', l), lang)
    for (const path of pages) {
      if (path === '/login') await page.evaluate(() => localStorage.removeItem('gau.session'))
      await page.goto(path)
      await page.locator('main h1, main h2').first().waitFor()
      await page.evaluate(() => document.fonts.ready)
      expect(new URL(page.url()).pathname).toBe(path.split('?')[0])
      for (const width of [1440, 1024, 768, 390, 360, 320]) {
        await page.setViewportSize({ width, height: 800 })
        await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => resolve())))
        const issues = await page.evaluate(() => {
          const out = []
          if (document.documentElement.scrollWidth > innerWidth + 1)
            out.push('body ' + document.documentElement.scrollWidth)
          for (const el of document.querySelectorAll(
            'button,a,h1,h2,.stat,.field,.card,td,.badge,.topbar,.welcome,.nav-links,.filters,.details dd,dialog',
          )) {
            const rect = el.getBoundingClientRect()
            if (!rect.width) continue
            if (
              rect.right > innerWidth + 1 ||
              rect.left < -1 ||
              (el.scrollWidth > el.clientWidth + 2 && el.clientWidth > 0)
            )
              out.push(
                el.tagName +
                  ' ' +
                  el.className +
                  ' ' +
                  el.textContent.slice(0, 25) +
                  ' ' +
                  el.scrollWidth +
                  '/' +
                  el.clientWidth,
              )
            if (el.matches('a,button') && rect.height < 43.9)
              out.push('short ' + el.outerHTML.slice(0, 65))
          }
          return out
        })
        if (issues.length) errors.push(path + ' ' + width + ': ' + issues.join(', '))
      }
    }
    expect([...new Set(errors)]).toEqual([])
  })
}
