import { test, expect, type Page } from '@playwright/test'

const ready = (page: Page) => expect(page.locator('.content')).toHaveAttribute('style', /--footer-h/)
const y = (page: Page) => page.evaluate(() => scrollY)
const push = (page: Page, to: string) => page.evaluate(p => (document.querySelector('#__nuxt') as any)
  .__vue_app__.config.globalProperties.$router.push(p).then(() => {}), to)
const back = (page: Page) => page.getByRole('link', { name: '← Accueil' })

/** `__y` : position au dernier clic. `__top` : plus haute position peinte de l'accueil depuis ce clic. */
const watch = (page: Page) => page.addInitScript(() => {
  const w = window as any
  addEventListener('click', () => { w.__top = Infinity; if (document.querySelector('.content')) w.__y = scrollY }, true)
  const frame = () => { if (document.querySelector('.content')) w.__top = Math.min(w.__top ?? Infinity, scrollY); requestAnimationFrame(frame) }
  requestAnimationFrame(frame)
})
async function open(page: Page, path = '/') {
  await watch(page)
  await page.goto(path)
  if (path === '/') await ready(page)
}
/** Quitte l'accueil par `link` et rend la position quittée. */
async function leave(page: Page, link: string) {
  await page.locator(link).evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
  await page.waitForTimeout(300)
  await page.locator(link).click()
  await expect(page.locator('.content')).toHaveCount(0)
  return page.evaluate(() => (window as any).__y as number)
}
async function returns(page: Page, at: number) {
  await ready(page)
  await expect.poll(async () => Math.abs(await y(page) - at)).toBeLessThanOrEqual(2)
  // Rien ne bouge après coup.
  await page.waitForTimeout(700)
  expect(Math.abs(await y(page) - at)).toBeLessThanOrEqual(2)
}

for (const [name, link] of [
  ['le parcours', '#about .about-link'], ['une prestation', '#about .services li:nth-child(2) a'], ['une étude', '#projets .studies a'],
  ['Contact', '#hero .hero-actions > .cta'], ['Services', '.hero-actions a[href="/services"]'],
] as const) {
  test(`retour depuis ${name}, après deux autres pages : même position, focus rendu, jamais le haut`, async ({ page }) => {
    await open(page)
    const at = await leave(page, link)
    await push(page, '/services/infrastructure-hebergement')
    await push(page, '/articles')
    await back(page).click()
    await returns(page, at)
    await expect(page.locator(link)).toBeFocused()
    expect(await page.evaluate(() => (window as any).__top)).toBeGreaterThanOrEqual(at - 2)
    // vue-router y garde aussi ses positions : seule la trace du site doit disparaître.
    expect(await page.evaluate(() => Object.keys(sessionStorage).filter(k => k !== 'vue-router:scroll'))).toEqual([])
  })
}

test('retour depuis l’IA : la même étape de la scène épinglée', async ({ page }) => {
  await open(page)
  await page.locator('#ia').evaluate(el => scrollTo({ top: el.getBoundingClientRect().top + scrollY + innerHeight, behavior: 'instant' }))
  const card = page.locator('.orc-card.on')
  await expect(card).toBeVisible()
  await page.waitForTimeout(600)
  const id = await card.getAttribute('id')
  await card.locator('a', { hasText: 'En parler' }).click()
  await page.waitForURL('**/contact?type=*')
  const at = await page.evaluate(() => (window as any).__y as number)
  await back(page).click()
  await returns(page, at)
  await expect(page.locator(`#${id} a`, { hasText: 'En parler' })).toBeFocused()
})

test('retour depuis l’IA : une fiche affichée en retard reçoit quand même le focus', async ({ page }) => {
  await open(page)
  await page.locator('#ia').evaluate(el => scrollTo({ top: el.getBoundingClientRect().top + scrollY + innerHeight, behavior: 'instant' }))
  await page.waitForTimeout(600)
  const id = await page.locator('.orc-card.on').getAttribute('id')
  await page.locator('.orc-card.on a', { hasText: 'En parler' }).click()
  await page.waitForURL('**/contact?type=*')
  const late = await page.addStyleTag({ content: '.orc-card { visibility: hidden !important }' })
  await back(page).click()
  await expect(page.locator('#ia')).toBeFocused()
  await late.evaluate(el => (el as HTMLElement).remove())
  await expect(page.locator(`#${id} a`, { hasText: 'En parler' })).toBeFocused()
})

test('sections épinglées, FAQ et pied de page : même position au retour', async ({ page }) => {
  await open(page)
  const total = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight)
  const stack = await page.locator('.hold').evaluate(el => el.getBoundingClientRect().top + scrollY + innerHeight * 0.4)
  const methode = await page.locator('#methode').evaluate(el => el.getBoundingClientRect().top + scrollY + innerHeight * 1.3)
  const faq = await page.locator('#faq').evaluate(el => el.getBoundingClientRect().top + scrollY + 40)
  for (const top of [methode, stack, faq, total]) {
    await page.evaluate(t => scrollTo({ top: t, behavior: 'instant' }), top)
    await page.waitForTimeout(200)
    const at = await y(page)
    await push(page, '/articles')
    await back(page).click()
    await returns(page, at)
  }
})

test('page ouverte directement : haut de l’accueil ; page actualisée : origine gardée', async ({ page }) => {
  await open(page, '/parcours')
  await back(page).click()
  await returns(page, 0)
  const at = await leave(page, '#projets .studies a')
  await page.reload()
  await back(page).click()
  await returns(page, at)
})

test('clavier : aller et retour avec Entrée', async ({ page }) => {
  await open(page)
  const link = page.locator('#about .about-link')
  await link.focus()
  await page.waitForTimeout(300)
  await page.keyboard.press('Enter')
  await page.waitForURL('**/parcours')
  const at = await page.evaluate(() => (window as any).__y as number)
  await back(page).focus()
  await page.keyboard.press('Enter')
  await returns(page, at)
  await expect(link).toBeFocused()
})

test('largeur changée entre-temps : le lien reste visible et reçoit le focus', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await open(page)
  const link = '#projets .studies a'
  await leave(page, link)
  await page.setViewportSize({ width: 390, height: 844 })
  await back(page).click()
  await ready(page)
  await expect(page.locator(link)).toBeFocused()
  await expect(page.locator(link)).toBeInViewport()
})

test('Précédent et Suivant : position du navigateur ; une ancre explicite l’emporte', async ({ page }) => {
  await open(page)
  const at = await leave(page, '#projets .studies a')
  await page.goBack()
  await returns(page, at)
  await page.evaluate(() => scrollTo({ top: 300, behavior: 'instant' }))
  await page.goForward()
  await page.waitForURL('**/projets/**')
  await page.goBack()
  await returns(page, 300)
  await leave(page, '#about .about-link')
  await page.waitForTimeout(500) // la position de la page quittée est appliquée
  await push(page, '/#ia')
  await ready(page)
  await expect.poll(() => page.locator('#ia').evaluate(el => Math.abs(el.getBoundingClientRect().top))).toBeLessThanOrEqual(2)
})

test('double clic, molette : une seule restauration, abandonnée si le visiteur défile', async ({ page }) => {
  await open(page)
  const at = await leave(page, '#projets .studies a')
  await page.locator('.brand').dblclick()
  await returns(page, at)
  await page.mouse.move(600, 400)
  await leave(page, '#projets .studies a')
  await back(page).click()
  await ready(page)
  await page.mouse.wheel(0, 500)
  await expect.poll(() => y(page)).toBeGreaterThan(at + 300)
  await page.waitForTimeout(1000)
  expect(await y(page)).toBeGreaterThan(at + 300)
})

test('ancien clic hors de l’écran au départ : la position compte, pas ce lien', async ({ page }) => {
  await open(page)
  await page.locator('#quick-open').click()
  await page.keyboard.press('Escape')
  const top = await page.locator('#faq').evaluate(el => el.getBoundingClientRect().top + scrollY)
  await page.evaluate(t => scrollTo({ top: t, behavior: 'instant' }), top)
  await page.waitForTimeout(300)
  const at = await y(page)
  await push(page, '/articles')
  await back(page).click()
  await returns(page, at)
})

test('retour refusé : la demande est oubliée', async ({ page }) => {
  await open(page)
  await leave(page, '#about .about-link')
  await page.evaluate(() => {
    const router = (document.querySelector('#__nuxt') as any).__vue_app__.config.globalProperties.$router
    const stop = router.beforeResolve(() => { stop(); return false })
  })
  await back(page).click()
  await page.waitForTimeout(300)
  await expect(page).toHaveURL(/\/parcours$/)
  await push(page, '/')
  await returns(page, 0)
})

test('stockage refusé ou origine illisible : haut de l’accueil, sans erreur', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', e => errors.push(e.message))
  await open(page)
  await leave(page, '#about .about-link')
  await page.evaluate(() => sessionStorage.setItem('epure-origin', '{"section":'))
  await back(page).click()
  await returns(page, 0)
  await page.evaluate(() => { Storage.prototype.setItem = () => { throw new DOMException('refusé') } })
  await leave(page, '#about .about-link')
  await back(page).click()
  await returns(page, 0)
  expect(errors).toEqual([])
})

test('section disparue : haut ; lien disparu : la section, qui reçoit le focus', async ({ page }) => {
  await open(page, '/parcours')
  const from = (o: object) => page.evaluate(v => sessionStorage.setItem('epure-origin', v), JSON.stringify(o))
  await from({ section: 'ancienne', ratio: 0.5, trigger: null })
  await back(page).click()
  await returns(page, 0)
  await push(page, '/parcours')
  await from({ section: 'projets', ratio: 0, trigger: { sel: 'a[href="/projets/disparu"]', n: 0 } })
  await back(page).click()
  await ready(page)
  await expect(page.locator('#projets')).toBeFocused()
  expect(await page.locator('#projets').evaluate(el => Math.abs(el.getBoundingClientRect().top))).toBeLessThanOrEqual(2)
})

for (const mode of ['sans View Transitions', 'mouvement réduit'] as const) {
  test(`${mode} : même position au retour`, async ({ page }) => {
    if (mode === 'mouvement réduit') await page.emulateMedia({ reducedMotion: 'reduce' })
    else await page.addInitScript(() => { delete (Document.prototype as any).startViewTransition })
    await open(page)
    const at = await leave(page, '#projets .studies a')
    await back(page).click()
    await returns(page, at)
    await expect(page.locator('#projets .studies a').first()).toBeFocused()
  })
}

test('fondu de page : 320 ms et 6 px, une fois par page ; ni pour une ancre, ni pour le thème, ni en mouvement réduit', async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as any
    w.__vt = []
    const start = document.startViewTransition.bind(document)
    document.startViewTransition = ((cb: any) => {
      const t = start(cb)
      t.ready.then(() => w.__vt.push(document.getAnimations().map(a => a.effect as KeyframeEffect)
        .filter(e => e.pseudoElement === '::view-transition-new(root)')
        .map(e => [e.getTiming().duration, (e.getKeyframes()[0] as any).transform ?? 'none'])), () => {})
      return t
    }) as any
  })
  const seen = () => page.evaluate(() => (window as any).__vt)
  await open(page)
  await page.locator('.nav a', { hasText: 'Réalisations' }).click()
  await page.waitForTimeout(800)
  expect(await seen()).toEqual([])
  await push(page, '/parcours')
  await expect.poll(seen).toEqual([[[320, 'translateY(6px)']]])
  await expect(page.locator('html')).not.toHaveClass(/page-vt/)
  await page.locator('.theme-toggle').click()
  await expect.poll(async () => (await seen()).length).toBe(2)
  expect(JSON.stringify((await seen())[1])).not.toContain('translateY')
  await page.waitForTimeout(600)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await push(page, '/articles')
  await page.waitForTimeout(500)
  expect((await seen()).length).toBe(2)
})
