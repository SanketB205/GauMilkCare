import { test, expect } from '@playwright/test'
test('mobile dialog sizing, keyboard navigation and visible validation', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 650 })
  await page.goto('/')
  const dialog = page.locator('dialog')
  const buttons = page.locator('.quick>.stats>button')
  for (const language of ['en', 'hi', 'mr']) {
    await page.locator('header select').selectOption(language)
    for (const index of [0, 1, 2]) {
      const target = buttons.nth(index)
      await target.click()
      await expect(dialog).toBeVisible()
      if (index === 0) await dialog.locator('summary').click()
      if (index === 1) {
        await dialog.locator('[name=tag]').fill('GC-101')
        await dialog.locator('button[type=submit]').click()
        await expect(dialog.getByRole('status')).toBeVisible()
      }
      for (const width of [320, 360, 390, 768, 1024, 1440]) {
        await page.setViewportSize({ width, height: 650 })
        expect(await dialog.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThan(2)
      }
      await page.keyboard.press('Escape')
      await expect(dialog).toHaveCount(0)
      await expect(target).toBeFocused()
      await page.setViewportSize({ width: 320, height: 650 })
    }
  }
})
