import { test, expect } from '@playwright/test'

test('le texte des sections est rendu (SSR / SEO)', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('#plan')).toContainText('MÉTHODE')
  await expect(page.locator('#s3')).toContainText('SUITE')
  await expect(page.locator('#lab')).toContainText('Assemblez les modules')
})

test('scroll-spy : l’item actif change au scroll', async ({ browser }) => {
  // Contexte reduced-motion → scroll natif déterministe (pas de Lenis à attendre).
  const ctx = await browser.newContext({ reducedMotion: 'reduce' })
  const page = await ctx.newPage()
  await page.goto('/')
  const studio = page.locator('.nav a', { hasText: 'Studio' })
  await expect(studio).toHaveClass(/active/) // actif en haut de page
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
  await expect(studio).not.toHaveClass(/active/, { timeout: 8000 }) // le spy a suivi
  await ctx.close()
})

test('reduced-motion : la navigation clavier fait défiler (scroll natif, A5)', async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: 'reduce' })
  const page = await ctx.newPage()
  await page.goto('/')
  // Attendre l'hydratation client : la classe active est posée par le JS monté,
  // donc le listener clavier (A5) l'est aussi.
  await expect(page.locator('.nav a.active')).toBeVisible()
  const before = await page.evaluate(() => window.scrollY)
  await page.keyboard.press('ArrowDown')
  await page.waitForTimeout(800)
  const after = await page.evaluate(() => window.scrollY)
  expect(after).toBeGreaterThan(before)
  await ctx.close()
})
