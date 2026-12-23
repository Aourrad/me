import { test, expect, type Browser, type Page } from '@playwright/test'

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
  expect(html).toContain('href="https://github.com/Aourrad/me"') // FR-011
})

// Ouvre la page montée, avec un colophon de 600 caractères (SC-006) si demandé.
async function openHome(browser: Browser, viewport: { width: number, height: number }, longColophon = true) {
  const ctx = await browser.newContext({ reducedMotion: 'reduce', viewport })
  const page = await ctx.newPage()
  await page.goto('/')
  await mounted(page)
  if (longColophon) {
    await page.locator('.ftr-colo-body').evaluate(el => { el.textContent = 'Colophon. '.repeat(60) })
    // La page a remesuré le footer agrandi.
    await expect.poll(() => page.evaluate(() => {
      const h = document.querySelector<HTMLElement>('.ftr')!.offsetHeight
      return document.querySelector('.content')!.getAttribute('style')!.includes(`--footer-h: ${h}px`)
    })).toBe(true)
  }
  return { ctx, page }
}

// En entier à l'écran et non recouvert.
const visible = (n: Element) => {
  const r = n.getBoundingClientRect()
  return r.top >= 0 && r.bottom <= innerHeight
    && n.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2))
}

for (const viewport of [{ width: 390, height: 844 }, { width: 360, height: 640 }]) {
  test(`footer entièrement atteignable à ${viewport.width}x${viewport.height} (colophon de 600 caractères)`, async ({ browser }) => {
    const { ctx, page } = await openHome(browser, viewport)
    for (const sel of ['.ftr-word', '.ftr-mail', '.ftr-colo-body', '.ftr-base']) {
      // Atteignable = au moins une position de scroll le montre en entier.
      const reached = await page.evaluate(([sel, visible]) => {
        const n = document.querySelector(sel)!
        const ok = new Function(`return (${visible})`)() as (n: Element) => boolean
        for (let y = document.documentElement.scrollHeight - innerHeight; y >= 0; y -= 40) {
          scrollTo({ top: y, behavior: 'instant' })
          if (ok(n)) return true
        }
        return false
      }, [sel, visible.toString()] as const)
      expect(reached, sel).toBe(true)
    }
    await ctx.close()
  })

  test(`« Me contacter » montre le nom et l'e-mail à ${viewport.width}x${viewport.height}`, async ({ browser }) => {
    const { ctx, page } = await openHome(browser, viewport)
    await page.locator('.cta').click()
    for (const sel of ['.ftr-word', '.ftr-mail']) {
      await expect.poll(() => page.locator(sel).evaluate(visible), { message: sel }).toBe(true)
    }
    await ctx.close()
  })
}

test('footer plus haut que l’écran : révélé sous le contenu, puis le reste défile (1280x720)', async ({ browser }) => {
  const { ctx, page } = await openHome(browser, { width: 1280, height: 720 })
  const ftr = () => page.locator('.ftr').evaluate((el) => {
    const r = el.getBoundingClientRect()
    return { top: Math.round(r.top), bottom: Math.round(r.bottom), height: r.height }
  })
  expect((await ftr()).height).toBeGreaterThan(720)
  // Mi-révélation : le contenu couvre la moitié haute, le footer est déjà épinglé en haut.
  await page.evaluate(() => {
    const c = document.querySelector('.content')!
    scrollTo({ top: scrollY + c.getBoundingClientRect().bottom - innerHeight / 2, behavior: 'instant' })
  })
  expect((await ftr()).top).toBe(0)
  await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }))
  expect((await ftr()).bottom).toBe(720)
  await ctx.close()
})
