import { test, expect, type Page } from '@playwright/test'

async function open(page: Page) {
  await page.goto('/')
  await expect(page.locator('.content')).toHaveAttribute('style', /--footer-h/)
}
/** Place la section épinglée à la fraction `p` de son défilement. */
const scrollScene = (page: Page, id: string, p: number) => page.locator(`#${id}`).evaluate((el, p) => {
  const top = el.getBoundingClientRect().top + scrollY
  scrollTo({ top: top + (el.clientHeight - innerHeight) * p, behavior: 'instant' })
}, p)

test('Méthode : cinq temps au défilement, étape du contenu correspondante, plein écran', async ({ page }) => {
  await open(page)
  const active = page.locator('#methode .plan-visual [data-beat].now')
  const step = page.locator('#methode .steps li.on b')
  for (const [p, beat, name] of [[0.05, 1, 'Cadrage'], [0.3, 2, 'Architecture'], [0.5, 3, 'Architecture'], [0.7, 4, 'Architecture'], [0.95, 5, 'Livraison']] as const) {
    await scrollScene(page, 'methode', p)
    await expect(active.first()).toHaveAttribute('data-beat', String(beat))
    await expect(step).toHaveText(name)
  }
  const map = (await page.locator('#methode .plan-visual').boundingBox())!
  expect(map.width).toBeGreaterThan(page.viewportSize()!.width * 0.8)
})

test('Méthode : « Passer cette scène » mène à l’IA, au clavier', async ({ page }) => {
  await open(page)
  await scrollScene(page, 'methode', 0.05)
  const skip = page.locator('#methode .skip-scene')
  await skip.focus()
  await page.keyboard.press('Enter')
  await expect.poll(() => page.locator('#ia').evaluate(el => Math.abs(Math.round(el.getBoundingClientRect().top))), { timeout: 20000 }).toBeLessThan(3)
})

test('Méthode : en mobile, pas d’épinglage et aucun débordement', async ({ browser }) => {
  const page = await browser.newPage({ viewport: { width: 360, height: 640 } })
  await open(page)
  await expect(page.locator('#methode .plan-sticky')).toHaveCSS('position', 'static')
  await expect(page.locator('#methode .skip-scene')).toBeHidden()
  await expect(page.locator('#methode .map [data-beat]')).not.toHaveCount(0)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360)
  await page.close()
})
