import { expect, test } from '@playwright/test'

test('toggle persists across refresh, navigation and sign out, and uses translated labels', async ({
  page,
}) => {
  await page.goto('/')
  const root = page.locator('html')
  const toggle = (name) => page.getByRole('button', { name, exact: true })
  await expect(root).toHaveCSS('color-scheme', 'light')
  const card = page.locator('.stat').first()
  await expect(card).toHaveCSS('background-color', 'rgb(255, 255, 255)')
  await toggle('Switch to dark mode').press('Enter')
  await expect(root).toHaveCSS('color-scheme', 'dark')
  await expect(card).toHaveCSS('background-color', 'rgb(22, 35, 32)')
  await expect(page.locator('.recharts-area-curve').first()).toHaveCSS(
    'stroke',
    'rgb(78, 217, 142)',
  )
  await page.reload()
  await expect(toggle('Switch to light mode')).toBeVisible()
  await page.getByRole('link', { name: 'Milk Management' }).click()
  await expect(page.getByRole('heading', { name: 'Milk Records' })).toBeVisible()
  await toggle('Add Milk').click()
  await expect(page.locator('dialog')).toHaveCSS('background-color', 'rgb(22, 35, 32)')
  await page.keyboard.press('Escape')
  await expect(page.locator('dialog')).toHaveCount(0)
  await expect(toggle('Add Milk')).toBeFocused()
  await toggle('Farmer Profile').click()
  await expect(toggle('Farmer Profile')).toHaveAttribute('aria-expanded', 'true')
  await toggle('Log out').click()
  await expect(page).toHaveURL(/login/)
  await page.setViewportSize({ width: 320, height: 700 })
  await page.locator('select').selectOption('mr')
  await toggle('लाइट मोड सुरू करा').click()
  await expect(root).toHaveCSS('color-scheme', 'light')
  await page.reload()
  await expect(toggle('डार्क मोड सुरू करा')).toBeVisible()
  await page.locator('select').selectOption('hi')
  await toggle('डार्क मोड चालू करें').click()
  await expect(toggle('लाइट मोड चालू करें')).toBeVisible()
  await expect(root).toHaveCSS('color-scheme', 'dark')
})

test('theme control remains reachable at all header sizes', async ({ page }) => {
  await page.goto('/')
  for (const width of [320, 360, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 800 })
    const controls = page.locator('.toolbar')
    const button = controls.getByRole('button', { name: /Switch to/ })
    await button.click()
    await expect(button).toBeInViewport({ ratio: 1 })
    const bounds = await button.boundingBox()
    expect(bounds.width).toBeGreaterThanOrEqual(44)
    expect(bounds.height).toBeGreaterThanOrEqual(44)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
  }
})
