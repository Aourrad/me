import { test, expect, type Page } from '@playwright/test'

// `.nav a.active` existe dès le HTML SSR : il ne prouve pas que le JS est monté.
// `--footer-h` n'est posé que par onMounted (listeners clavier et scroll-spy compris).
const mounted = (page: Page) => expect(page.locator('.content')).toHaveAttribute('style', /--footer-h/)

test('le texte des sections est rendu (SSR / SEO)', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('#methode')).toContainText('MÉTHODE')
  await expect(page.locator('#projets')).toContainText('PROJETS')
})

test('scroll-spy : l’item actif change au scroll', async ({ browser }) => {
  // Contexte reduced-motion → scroll natif déterministe (pas de Lenis à attendre).
  const ctx = await browser.newContext({ reducedMotion: 'reduce' })
  const page = await ctx.newPage()
  await page.goto('/')
  const studio = page.locator('.nav a', { hasText: 'Profil' })
  await mounted(page)
  await expect(studio).toHaveClass(/active/) // actif en haut de page
  // Une section précise, pas le bas de page : là, seul le footer est à l'écran.
  await page.locator('#about').evaluate(el => el.scrollIntoView())
  await expect(page.locator('.nav a', { hasText: 'À propos' })).toHaveClass(/active/) // le spy a suivi
  await ctx.close()
})

test('reduced-motion : la navigation clavier fait défiler (scroll natif, A5)', async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: 'reduce' })
  const page = await ctx.newPage()
  await page.goto('/')
  await mounted(page)
  const before = await page.evaluate(() => window.scrollY)
  await page.keyboard.press('ArrowDown')
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(before)
  await ctx.close()
})

test('home CMS : contenu embarqué sans backend, structure et colophon dans le HTML', async ({ request }) => {
  // Rendu SSR brut (sans JS) : le texte doit être dans le DOM (constitution I).
  const html = await (await request.get('/')).text()
  expect(html).toContain('data-source="static"')
  const ids = [...html.matchAll(/<section[^>]*\sid="(hero|about|projets|methode|ia|stack)"/g)].map(m => m[1])
  expect(ids).toEqual(['hero', 'about', 'projets', 'methode', 'ia', 'stack'])
  expect(html).toContain('Sous le capot')
  expect(html).toContain('Contenu embarqué')
  expect(html).toContain('CADRAGE') // HUD Méthode dérivé de steps[i].b
})

for (const viewport of [{ width: 390, height: 844 }, { width: 360, height: 640 }]) {
  test(`footer entièrement atteignable à ${viewport.width}x${viewport.height} (colophon de 600 caractères)`, async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: 'reduce', viewport })
    const page = await ctx.newPage()
    await page.goto('/')
    await mounted(page)
    await page.locator('.ftr-colo-body').evaluate(el => { el.textContent = 'Colophon. '.repeat(60) })
    for (const sel of ['.ftr-word', '.ftr-mail', '.ftr-colo-body', '.ftr-base']) {
      const el = page.locator(sel)
      // Atteignable = amené à l'écran par le scroll, en entier et non recouvert.
      await expect.poll(() => el.evaluate((n) => {
        n.scrollIntoView({ block: 'center' })
        const r = n.getBoundingClientRect()
        const inside = r.top >= 0 && r.bottom <= innerHeight
        return inside && n.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2))
      }), { message: sel }).toBe(true)
    }
    await ctx.close()
  })
}
