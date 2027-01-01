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

test('Méthode : six temps au défilement, un seul actif, dans les deux sens, plein écran', async ({ page }) => {
  await open(page)
  const active = page.locator('#methode .plan-visual [data-beat].now')
  const step = page.locator('#methode .steps li.on b')
  const names = ['Cadrage', 'Architecture', 'Architecture', 'Architecture', 'Architecture', 'Livraison']
  const beats = [1, 2, 3, 4, 5, 6]
  for (const beat of [...beats, ...beats.slice().reverse()]) {
    await scrollScene(page, 'methode', (beat - 0.5) / 6)
    await expect(active).toHaveCount(1)
    await expect(active).toHaveAttribute('data-beat', String(beat))
    await expect(step).toHaveText(names[beat - 1]!)
    // Les nœuds passés sont « terminés », jamais les suivants.
    await expect(page.locator('#methode .map li.done')).toHaveCount(Math.min(5, beat - 1))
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

const node = '#ia .orc-node[aria-pressed="true"]'
const nodeIndex = (page: Page) => page.locator(node).evaluate(el => [...el.closest('ol')!.querySelectorAll('.orc-node')].indexOf(el))
const pinned = (page: Page) => page.locator('#ia .sec-inner')

test('IA : les six univers suivent le défilement et tiennent à l’écran, avec leur exemple et leur intérêt', async ({ page }) => {
  await open(page)
  const count = await page.locator('#ia .orc-node').count()
  expect(count).toBe(6)
  for (let i = 0; i < count; i++) {
    await scrollScene(page, 'ia', (i + 0.5) / count)
    await expect.poll(() => nodeIndex(page)).toBe(i)
    await expect(page.locator('#ia .orc-card.on')).toBeInViewport({ ratio: 1 })
    await expect(page.locator('#ia .orc-card.on dl')).toContainText(/Exemple[\s\S]*Intérêt/i)
  }
  await expect(pinned(page)).toHaveCSS('position', 'sticky')
  expect(await page.locator('#ia').innerText()).not.toMatch(/\d\s?(ms|€|%)/)
})

test('IA : choisir une étape défile jusqu’à elle ; « Passer » mène à la Stack', async ({ page }) => {
  await open(page)
  await scrollScene(page, 'ia', 0.01)
  await page.locator('#ia .orc-node').nth(3).click()
  // L'étape suit le défilement, plus long sur un poste chargé ; une fois arrivée, elle ne bouge plus.
  await expect.poll(() => nodeIndex(page), { timeout: 15000 }).toBe(3)
  await expect.poll(() => page.evaluate(async () => { const y = scrollY; await new Promise(r => setTimeout(r, 400)); return Math.abs(scrollY - y) }), { timeout: 15000 }).toBeLessThan(1)
  expect(await nodeIndex(page)).toBe(3)
  const skip = page.locator('#ia .skip-scene')
  await skip.focus()
  await page.keyboard.press('Enter')
  await expect.poll(() => page.locator('#stack').evaluate(el => Math.abs(Math.round(el.getBoundingClientRect().top))), { timeout: 20000 }).toBeLessThan(3)
})

for (const [label, options] of [
  ['mobile', { viewport: { width: 360, height: 640 } }],
  ['mouvement réduit', { viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce' as const }],
] as const) {
  test(`IA : ${label}, sans épinglage, l’étape choisie s’affiche`, async ({ browser }) => {
    const page = await browser.newPage(options)
    await open(page)
    await expect(pinned(page)).not.toHaveCSS('position', 'sticky')
    await expect(page.locator('#ia .skip-scene')).toBeHidden()
    const third = page.locator('#ia .orc-node').nth(2)
    await third.click()
    await expect(third).toHaveAttribute('aria-pressed', 'true')
    await expect(page.locator('#ia .orc-card.on')).toBeVisible()
    await expect(page.locator('#ia .orc-card:visible')).toHaveCount(1)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(options.viewport.width)
    await page.close()
  })
}

test('IA : sans script, toutes les fiches sont lisibles', async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false })
  await page.goto('/')
  await expect(page.locator('#ia .orc-card:visible')).toHaveCount(await page.locator('#ia .orc-node').count())
  // Les fiches ne débordent pas sur la suite de la section.
  expect(await page.locator('#ia').evaluate(el => el.querySelector('.orc-card:last-child')!.getBoundingClientRect().bottom <= el.getBoundingClientRect().bottom)).toBe(true)
  await page.close()
})

const card = (page: Page, name: string) => page.locator('#stack .trust-i', { hasText: name })
const onCards = (page: Page) => page.locator('#stack .trust-i.on')

test('Stack : descriptions sans survol ; survol, clic et clavier n’allument qu’une carte', async ({ page }) => {
  await open(page)
  await page.locator('#stack').scrollIntoViewIfNeeded()
  await expect(page.locator('#stack .trust-d')).toHaveCount(8)
  await expect(page.locator('#stack .trust-p')).toHaveCount(8)
  await expect(card(page, 'KEYCLOAK').locator('.trust-p')).toContainText('réserver certains accès à un réseau privé')
  await expect(card(page, 'KEYCLOAK').locator('.trust-d')).toBeVisible()
  const only = async (name: string) => {
    await expect(onCards(page)).toHaveCount(1)
    await expect(onCards(page)).toContainText(name)
  }
  await card(page, 'KEYCLOAK').locator('button').click()
  await only('KEYCLOAK')
  await card(page, 'DOCKER').hover()
  await only('DOCKER')
  await page.mouse.move(2, 2)
  await only('KEYCLOAK')
  await card(page, 'VUE / NUXT').hover()
  await page.keyboard.press('Tab') // le clavier l'emporte sur le pointeur immobile
  await only('CLOUDFLARE')
})

test('Stack : au tactile, seule la carte touchée est choisie', async ({ browser }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })
  await open(page)
  for (const name of ['KEYCLOAK', 'GITLAB']) {
    await card(page, name).locator('button').tap()
    await expect(onCards(page)).toHaveCount(1)
    await expect(onCards(page)).toContainText(name)
    await expect(page.locator('#stack button[aria-pressed="true"]')).toHaveCount(1)
  }
  await page.close()
})

for (const [label, viewport, menu] of [
  ['ordinateur', { width: 1280, height: 720 }, '.nav'],
  ['mobile', { width: 390, height: 844 }, '.nav-toggle'],
] as const) for (const [how, webgl, path] of [
  ['le filet', true, '/'],
  ['le filet sans WebGL', false, '/'],
  ['l’adresse /#contact', true, '/#contact'],
] as const) {
  test(`Fin de page (${label}) : ${how} mène au contact, le menu s’efface puis revient`, async ({ browser }) => {
    const page = await browser.newPage({ viewport })
    if (!webgl) await page.addInitScript(() => {
      const get = HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...args: unknown[]) {
        return type.startsWith('webgl') ? null : get.call(this, type, ...args)
      } as typeof get
    })
    await page.goto(path)
    await expect(page.locator('.content')).toHaveAttribute('style', /--footer-h/)
    if (path === '/') await page.locator('.to-contact a').click()
    // Réellement visible : `toBeInViewport` passe aussi quand le contenu recouvre le pied de page.
    await expect.poll(() => page.locator('.ftr-mail').evaluate((el) => {
      const r = el.getBoundingClientRect()
      return !!document.elementFromPoint(r.left + 5, r.top + r.height / 2)?.closest('.ftr-mail')
    }), { timeout: 20000 }).toBe(true)
    // Fin du défilement animé avant de continuer, sinon il reprend la main.
    let last = -1
    await expect.poll(async () => { const y = await page.evaluate(() => scrollY); const still = y === last; last = y; return still }, { intervals: [500], timeout: 20000 }).toBe(true)
    await expect(page.locator(menu)).toHaveAttribute('inert', '')
    await expect(page.locator(menu)).toBeHidden()
    await expect(page.locator('.theme-toggle')).toBeVisible()
    await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }))
    await expect(page.locator(menu)).toBeVisible()
    await expect(page.locator(menu)).not.toHaveAttribute('inert', '')
    await page.close()
  })
}

/** Écrans étroits ou bas (paysage, zoom 200 %) : rien ne se recouvre ni ne sort de l'écran. */
for (const [width, height] of [[861, 521], [900, 700], [932, 430], [960, 500], [1023, 600], [1024, 600], [1280, 600], [1366, 657], [1280, 880]] as const) {
  test(`Scènes à ${width}×${height} : aucun recouvrement, phrases du schéma présentes`, async ({ browser }) => {
    const page = await browser.newPage({ viewport: { width, height } })
    await open(page)
    await scrollScene(page, 'methode', 0.5)
    for (const p of await page.locator('#methode .map .say').all()) await expect(p).toBeVisible()
    const method = await page.locator('#methode').evaluate((el) => {
      const r = (s: string) => el.querySelector(s)!.getBoundingClientRect()
      const v = el.querySelector('.plan-visual')!
      const inside = [...v.querySelectorAll('.map li, .delivery')].every(n => n.getBoundingClientRect().bottom <= v.getBoundingClientRect().bottom + 1)
      return { title: r('.plan-title').bottom <= r('.plan-visual').top + 1, inside, steps: r('.plan-visual').bottom <= r('.steps').top + 1 }
    })
    expect(method).toEqual({ title: true, inside: true, steps: true })

    const count = await page.locator('#ia .orc-node').count()
    await scrollScene(page, 'ia', 4.5 / count) // le plus long exemple
    await page.waitForTimeout(300)
    const ia = await page.locator('#ia').evaluate((el) => {
      const title = el.querySelector('.title')!.getBoundingClientRect()
      const top = Math.min(...[...el.querySelectorAll('.orc-steps, .orc-panel')].map(n => n.getBoundingClientRect().top))
      const skip = el.querySelector('.skip-scene')!.getBoundingClientRect()
      const pinned = getComputedStyle(el.querySelector('.sec-inner')!).position === 'sticky'
      return { title: title.bottom <= top + 1, fits: !pinned || skip.bottom <= innerHeight }
    })
    expect(ia).toEqual({ title: true, fits: true })
    await page.close()
  })
}

test('IA : scripts non chargés, ni épinglage ni fiche masquée', async ({ page }) => {
  await page.route(/\/_nuxt\/.*\.js/, r => r.abort())
  await page.goto('/')
  await expect(pinned(page)).not.toHaveCSS('position', 'sticky')
  await expect(page.locator('#ia .orc-card:visible')).toHaveCount(await page.locator('#ia .orc-node').count())
})

test('arrivée sur /#stack : la Stack reste en place quand l’IA s’allonge au montage', async ({ page }) => {
  await page.goto('/#stack')
  await expect(page.locator('.content')).toHaveAttribute('style', /--footer-h/)
  await expect.poll(() => page.locator('#stack').evaluate(el => Math.abs(Math.round(el.getBoundingClientRect().top)))).toBeLessThan(3)
})

test('IA : une étape choisie pendant un saut du menu l’emporte', async ({ page }) => {
  await open(page)
  await scrollScene(page, 'ia', 0.01)
  await page.locator('.nav a', { hasText: 'Accueil' }).click()
  await page.locator('#ia .orc-node').nth(3).dispatchEvent('click')
  await page.waitForTimeout(2500)
  expect(await nodeIndex(page)).toBe(3)
  await expect(page.locator('#ia .orc-card.on')).toBeInViewport()
})

test('IA : le défilement masque la fiche qui tient le focus, il passe à l’étape affichée', async ({ page }) => {
  await open(page)
  await scrollScene(page, 'ia', 0.01)
  await page.locator('#ia .orc-card.on a').first().focus()
  await scrollScene(page, 'ia', 0.55)
  await expect.poll(() => nodeIndex(page)).toBe(3)
  await expect(page.locator('#ia .orc-node').nth(3)).toBeFocused()
})

test('IA : choix en petit écran puis agrandissement, la fiche suit de nouveau le défilement', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await open(page)
  await page.locator('#ia .orc-node').nth(2).click()
  await page.setViewportSize({ width: 1280, height: 720 })
  await scrollScene(page, 'ia', 0.01)
  await expect.poll(() => nodeIndex(page)).toBe(0)
})
