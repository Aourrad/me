import { test, expect } from '@playwright/test'

const VIEWPORTS = [[360, 640], [390, 844], [768, 1024], [1440, 900], [1920, 1080]] as const

for (const [width, height] of VIEWPORTS) {
  test(`aucune erreur console à ${width}×${height}, parcours complet`, async ({ page }) => {
    const errors: string[] = []
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })
    page.on('pageerror', (e) => errors.push(e.message))
    await page.setViewportSize({ width, height })
    await page.goto('/')
    // `--footer-h` n'est posé que par onMounted.
    await expect(page.locator('.content')).toHaveAttribute('style', /--footer-h/)
    for (const id of ['about', 'projets', 'methode', 'ia', 'stack', 'hero']) {
      await page.locator(`#${id}`).evaluate((el) => el.scrollIntoView({ behavior: 'instant' }))
      await page.waitForTimeout(400)
    }
    expect(errors).toEqual([])
  })
}
