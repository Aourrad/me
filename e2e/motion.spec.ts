import { test, expect, type Page } from '@playwright/test'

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

for (const [width, height] of VIEWPORTS) {
  test(`CLS < 0,1 au chargement à ${width}×${height}`, async ({ page }) => {
    await page.addInitScript(() => {
      (window as any).__cls = 0
      ;(window as any).__shifts = []
      new PerformanceObserver((list) => {
        for (const e of list.getEntries() as any[]) {
          if (e.hadRecentInput) continue
          ;(window as any).__cls += e.value
          // Nomme les éléments déplacés : sans eux, un échec en CI ne dit rien.
          for (const s of e.sources) {
            const n = s.node?.nodeType === 3 ? s.node.parentElement : s.node
            ;(window as any).__shifts.push(`${e.value.toFixed(3)} ${n?.tagName}.${n?.getAttribute?.('class')} y${s.previousRect.y}h${s.previousRect.height} → y${s.currentRect.y}h${s.currentRect.height}`)
          }
        }
      }).observe({ type: 'layout-shift', buffered: true })
    })
    await page.setViewportSize({ width, height })
    await page.goto('/')
    await expect(page.locator('.content')).toHaveAttribute('style', /--footer-h/)
    await page.waitForTimeout(1500)
    const { cls, shifts } = await page.evaluate(() => ({ cls: (window as any).__cls, shifts: (window as any).__shifts.join('\n') }))
    expect(cls, shifts).toBeLessThan(0.1)
  })
}

test('le titre du hero, déjà à l’écran, ne clignote pas à l’hydratation', async ({ page }) => {
  await page.addInitScript(() => {
    (window as any).__dimmed = false
    const sample = () => {
      for (const w of document.querySelectorAll('#hero .title .word'))
        if (Number(getComputedStyle(w).opacity) < 1) (window as any).__dimmed = true
      requestAnimationFrame(sample)
    }
    requestAnimationFrame(sample)
  })
  await page.goto('/')
  await expect(page.locator('#hero .title .word').first()).toBeAttached()
  await page.waitForTimeout(1000)
  expect(await page.evaluate(() => (window as any).__dimmed)).toBe(false)
})

test('les mots du hero partent ensemble du décalage, sans saut différé', async ({ page }) => {
  await page.addInitScript(() => {
    const sample = () => {
      const ys = [...document.querySelectorAll('#hero .title .word')]
        .map((w) => new DOMMatrix(getComputedStyle(w).transform).m42)
      // Première image où un mot est décalé : tous doivent l'être.
      if (ys.some((y) => y > 1)) (window as any).__first ??= ys
      requestAnimationFrame(sample)
    }
    requestAnimationFrame(sample)
  })
  await page.goto('/')
  await page.waitForFunction(() => (window as any).__first)
  const first: number[] = await page.evaluate(() => (window as any).__first)
  expect(first.length).toBeGreaterThan(1)
  for (const y of first) expect(y).toBeGreaterThan(1)
})

test('le HUD ?debug n’est pas enfermé dans le calque de fond', async ({ page }) => {
  await page.goto('/?debug')
  await expect(page.locator('.hud-fps')).toBeAttached()
  await expect(page.locator('.gl-layer canvas.gl')).toBeAttached()
  await expect(page.locator('.gl-layer .hud-fps')).toHaveCount(0)
})

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false })
  for (const [width, height] of VIEWPORTS) {
    test(`hero, Méthode, IA et footer lisibles à ${width}×${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height })
      await page.goto('/')
      await expect(page.locator('#hero .title')).toBeInViewport({ ratio: 1 })
      const steps = page.locator('#methode .steps li')
      await expect(steps).toHaveCount(3)
      for (const li of await steps.all()) await expect(li).toHaveCSS('opacity', '1')
      const nodes = page.locator('#ia .orc-node')
      expect(await nodes.count()).toBeGreaterThan(1)
      for (const n of await nodes.all()) await expect(n).toHaveCSS('opacity', '1')
      await page.locator('.ftr-mail').scrollIntoViewIfNeeded()
      // toBeInViewport ignore le recouvrement : le footer doit aussi être au premier plan.
      expect(await page.locator('.ftr-mail').evaluate((el) => {
        const r = el.getBoundingClientRect()
        return el.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2))
      })).toBe(true)
      await expect(page.locator('.ftr-word .g').first()).toHaveCSS('opacity', '1')
    })
  }
})

/* ---- US1 : défilement (T012) ---- */
const open = async (page: Page) => {
  await page.goto('/')
  await expect(page.locator('.content')).toHaveAttribute('style', /--footer-h/)
}
const active = (page: Page) => page.locator('.rail a.active')
const scrollY = (page: Page) => page.evaluate(() => Math.round(window.scrollY))
const topOf = (page: Page, id: string) =>
  page.locator(`#${id}`).evaluate((el) => Math.round(el.getBoundingClientRect().top + window.scrollY))

test('deux appuis rapides sur « suivant » avancent de deux sections', async ({ page }) => {
  await open(page)
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('ArrowDown')
  await expect.poll(() => scrollY(page), { timeout: 5000 }).toBe(await topOf(page, 'projets'))
})

test('un saut court arrive sans traîner', async ({ page }) => {
  await open(page)
  // Le moteur 3D arrive après l'affichage : son initialisation ne doit pas tomber dans la seconde mesurée.
  await expect.poll(() => page.locator('.gl-layer canvas.gl').evaluate((c: HTMLCanvasElement) => c.width)).not.toBe(300)
  const target = await topOf(page, 'about')
  await page.locator('.nav a', { hasText: 'À propos' }).click()
  // Durée prévue : 0,7 s (test unitaire `jumpDuration`). La marge absorbe les images lentes d'une CI sans GPU,
  // tout en restant sous le saut le plus long (1,65 s).
  await expect.poll(async () => Math.abs((await scrollY(page)) - target), { timeout: 1500, intervals: [100] }).toBeLessThan(2)
})

for (const input of ['PageUp', 'molette'] as const) {
  test(`un saut est interrompu par ${input}`, async ({ page }) => {
    await open(page)
    const target = await topOf(page, 'stack')
    await page.locator('.rail a[data-label="Stack"]').click()
    await page.waitForTimeout(300)
    if (input === 'PageUp') await page.keyboard.press('PageUp')
    else await page.mouse.wheel(0, -200)
    await page.waitForTimeout(2000)
    expect(await scrollY(page)).toBeLessThan(target - 500)
  })
}

test('inversion rapide et clics enchaînés : la dernière intention gagne', async ({ page }) => {
  await open(page)
  await page.mouse.wheel(0, 2000)
  await page.waitForTimeout(150)
  const peak = await scrollY(page)
  await page.mouse.wheel(0, -2000)
  await expect.poll(() => scrollY(page)).toBeLessThan(peak)
  for (const label of ['À propos', 'IA', 'Réalisations']) await page.locator('.nav a', { hasText: label }).click()
  await expect.poll(() => scrollY(page), { timeout: 5000 }).toBe(await topOf(page, 'projets'))
})

test('section déjà affichée et dernière section : pas de mouvement', async ({ page }) => {
  await open(page)
  await page.keyboard.press('ArrowUp')
  await page.waitForTimeout(600)
  expect(await scrollY(page)).toBe(0)
  await page.locator('.rail a[data-label="Stack"]').click()
  await expect(active(page)).toHaveAttribute('data-label', 'Stack')
  await page.waitForTimeout(2000)
  const at = await scrollY(page)
  await page.keyboard.press('ArrowDown')
  await page.waitForTimeout(800)
  expect(await scrollY(page)).toBe(at)
})

test('onglet masqué puis visible : la navigation reprend sans erreur', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await open(page)
  const hide = (hidden: boolean) => page.evaluate((h) => {
    Object.defineProperty(document, 'hidden', { value: h, configurable: true })
    document.dispatchEvent(new Event('visibilitychange'))
  }, hidden)
  await hide(true)
  await page.waitForTimeout(500)
  await hide(false)
  await page.keyboard.press('ArrowDown')
  await expect.poll(() => scrollY(page)).toBe(await topOf(page, 'about'))
  expect(errors).toEqual([])
})

test('au repos, au plus deux boucles d’animation (moteur, scroll)', async ({ page }) => {
  await page.addInitScript(() => {
    const raf = window.requestAnimationFrame.bind(window)
    const w = window as unknown as { __raf: Map<string, number>, __count: boolean }
    w.__raf = new Map()
    window.requestAnimationFrame = (f) => raf((t) => {
      if (w.__count) { const k = String(f).slice(0, 80); w.__raf.set(k, (w.__raf.get(k) ?? 0) + 1) }
      f(t)
    })
  })
  await open(page)
  await page.mouse.move(400, 300)
  await page.waitForTimeout(2500)
  await page.evaluate(() => { (window as unknown as { __count: boolean }).__count = true })
  await page.waitForTimeout(1000)
  const loops = await page.evaluate(() =>
    [...(window as unknown as { __raf: Map<string, number> }).__raf].filter(([, n]) => n > 10))
  expect(loops.length, JSON.stringify(loops)).toBeLessThanOrEqual(2)
  await expect(page.locator('.cur-coord')).toHaveCSS('opacity', '0')
})

test('retour depuis un article : la position est restaurée, sans erreur', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await open(page)
  await page.locator('.nav a', { hasText: 'IA' }).click()
  const target = await topOf(page, 'ia')
  await expect.poll(() => scrollY(page), { timeout: 5000 }).toBe(target)
  await page.evaluate(() => (document.querySelector('#__nuxt') as unknown as
    { __vue_app__: { config: { globalProperties: { $router: { push(p: string): void } } } } })
    .__vue_app__.config.globalProperties.$router.push('/articles'))
  await expect(page).toHaveURL(/\/articles/)
  await page.waitForTimeout(800)
  await page.goBack()
  await expect.poll(() => scrollY(page), { timeout: 5000 }).toBe(target)
  expect(errors).toEqual([])
})

/* ---- US2 : narration (T019-T021, T035) ---- */
const jump = (page: Page, id: string) =>
  page.locator(`#${id}`).evaluate((el) => el.scrollIntoView({ behavior: 'instant' }))
const wordOpacity = (page: Page, id: string) =>
  page.locator(`#${id} .title .word`).first().evaluate((w) => getComputedStyle(w).opacity)

test('un titre se cache aussi quand on remonte au-dessus de son seuil', async ({ page }) => {
  await open(page)
  await jump(page, 'about')
  await expect.poll(() => wordOpacity(page, 'about')).toBe('1')
  await jump(page, 'hero')
  await expect.poll(() => wordOpacity(page, 'about')).toBe('0')
})

test('les lignes d’un titre sont recoupées au redimensionnement (jusqu’à 4 lignes et plus)', async ({ page }) => {
  await open(page)
  await jump(page, 'about')
  await page.setViewportSize({ width: 360, height: 640 })
  await expect.poll(() => page.locator('#about .title .line').evaluateAll((lines) =>
    lines.every((l) => l.getBoundingClientRect().height < parseFloat(getComputedStyle(l).fontSize) * 1.6))).toBe(true)
  await jump(page, 'about')
  await expect.poll(() => wordOpacity(page, 'about')).toBe('1')
})

test('les cartes entrent en cascade de 75 ms', async ({ page }) => {
  await open(page)
  await jump(page, 'projets')
  const delays = await page.locator('#projets .cards [data-enter]').evaluateAll((els) =>
    els.map((e) => parseFloat(getComputedStyle(e).transitionDelay)))
  expect(delays).toEqual([0, 0.075, 0.15])
  await expect(page.locator('#projets .cards [data-enter]').last()).toHaveCSS('opacity', '1')
})

test('même état de scène à la même position, par le haut et par le bas', async ({ page }) => {
  await open(page)
  const story = () => page.locator('.gl-layer').getAttribute('data-story')
  const at: Record<string, string | null> = {}
  for (const id of ['hero', 'about', 'projets', 'methode', 'ia', 'stack']) { await jump(page, id); await page.waitForTimeout(150); at[id] = await story() }
  expect([at.hero, at.about, at.projets, at.ia, at.stack]).toEqual(['0.000', '0.250', '0.500', '0.750', '1.000'])
  for (const id of ['ia', 'methode', 'projets', 'about', 'hero']) { await jump(page, id); await expect.poll(story).toBe(at[id]) }
})

test('la scène s’éteint sur la révélation du pied de page', async ({ page }) => {
  await open(page)
  await expect(page.locator('.gl-layer')).toHaveCSS('opacity', '1')
  await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }))
  await expect.poll(async () => Number(await page.locator('.gl-layer').evaluate((e) => getComputedStyle(e).opacity))).toBeLessThan(0.3)
})

/* ---- US3 : interactions (T023-T027) ---- */
test('menu mobile : inerte fermé, focus contenu et défilement bloqué ouvert, Échap', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await open(page)
  const sheet = page.locator('.nav-sheet'), toggle = page.locator('.nav-toggle')
  await expect(sheet).toHaveAttribute('inert', '')
  await toggle.click()
  await expect(sheet).not.toHaveAttribute('inert')
  await expect(sheet.locator('a').first()).toBeFocused()
  await expect(page.locator('.content > main, .content main').first()).toHaveJSProperty('inert', true)
  await page.mouse.wheel(0, 800)
  await page.waitForTimeout(400)
  expect(await scrollY(page)).toBe(0)
  await page.keyboard.press('Escape')
  await expect(sheet).toHaveAttribute('inert', '')
  await expect(toggle).toBeFocused()
  await expect(page.locator('main')).toHaveJSProperty('inert', false)
  await toggle.click()
  await sheet.locator('a', { hasText: 'IA' }).click()
  await expect.poll(() => scrollY(page), { timeout: 5000 }).toBe(await topOf(page, 'ia'))
})

test('une seule transition par navigation', async ({ page }) => {
  await open(page)
  await page.evaluate(() => {
    const w = window as unknown as { vt: number, css: boolean }
    w.vt = 0; w.css = false
    const start = document.startViewTransition.bind(document)
    document.startViewTransition = (cb?: never) => { w.vt++; return start(cb) }
    new MutationObserver(() => { if (document.querySelector('.page-enter-active, .page-leave-active')) w.css = true })
      .observe(document.body, { subtree: true, attributes: true, childList: true })
    ;(document.querySelector('#__nuxt') as any).__vue_app__.config.globalProperties.$router.push('/articles')
  })
  await expect(page).toHaveURL(/\/articles/)
  await page.waitForTimeout(1200)
  expect(await page.evaluate(() => { const w = window as unknown as { vt: number, css: boolean }; return [w.vt, w.css] })).toEqual([1, false])
})

test('le thème change en fondu unique, même en plein morph, sans erreur', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await open(page)
  await page.evaluate(() => {
    const start = document.startViewTransition.bind(document)
    document.startViewTransition = (cb?: never) => { document.body.dataset.vt = '1'; return start(cb) }
  })
  const before = await page.locator('html').getAttribute('data-theme')
  await page.mouse.wheel(0, 1200)
  await page.locator('.theme-toggle').click()
  await expect(page.locator('html')).not.toHaveAttribute('data-theme', before!)
  await expect(page.locator('body')).toHaveAttribute('data-vt', '1')
  expect(errors).toEqual([])
})

test('au repos : grain figé, scan joué une fois, wordmark sans boucle', async ({ page }) => {
  await open(page)
  await jump(page, 'methode')
  await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }))
  await expect(page.locator('.ftr-word')).toHaveClass(/\bin\b/)
  const style = (sel: string, pseudo?: string) => page.locator(sel).first().evaluate((e, p) => {
    const s = getComputedStyle(e, p); return [s.animationName, s.animationIterationCount]
  }, pseudo)
  expect((await style('.grain', '::before'))[0]).toBe('none')
  expect((await style('.ftr-word'))[0]).toBe('none')
  expect((await style('.ftr-word .ltr'))[0]).toBe('none')
  expect((await style('.bp-scan'))[1]).toBe('1')
  expect((await style('.bp-live'))[0]).toBe('none')
})

test('au clavier, la carte projet prend zoom, bordure et flèche', async ({ page }) => {
  await open(page)
  await jump(page, 'projets')
  // Les cartes embarquées sont en lecture seule : on donne une destination à la première.
  await page.evaluate(() => {
    const data = (document.querySelector('#__nuxt') as any).__vue_app__.config.globalProperties.$nuxt._asyncData.home.data
    const store = data.value
    const items = store.content.projets.items.map((it: object, i: number) => i ? it : { ...it, href: 'https://example.org', detail: undefined })
    data.value = { ...store, content: { ...store.content, projets: { ...store.content.projets, items } } }
  })
  const card = page.locator('#projets a.card')
  await card.focus()
  await page.keyboard.press('Shift+Tab'); await page.keyboard.press('Tab')
  await expect(card).toBeFocused()
  await expect(card).toHaveCSS('scale', '1.035')
  await expect(card.locator('.parrow')).toHaveCSS('opacity', '1')
})

/* ---- US4 : accessible et robuste (T028-T031) ---- */
const watchConsole = (page: Page) => {
  const seen: string[] = []
  page.on('console', (m) => { if (m.type() === 'error' || /Too many active WebGL/i.test(m.text())) seen.push(m.text()) })
  page.on('pageerror', (e) => seen.push(e.message))
  return seen
}

test('sans WebGL : la page reste lisible, sans erreur console', async ({ page }) => {
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
      return type.startsWith('webgl') ? null : (get as any).call(this, type, ...rest)
    } as typeof get
  })
  const errors = watchConsole(page)
  await open(page)
  await jump(page, 'about')
  await expect.poll(() => wordOpacity(page, 'about')).toBe('1')
  expect(errors).toEqual([])
})

test('contexte WebGL perdu puis restauré : aucune erreur, la scène revient', async ({ page }) => {
  const errors = watchConsole(page)
  await open(page)
  await page.locator('canvas.gl').evaluate(async (c: HTMLCanvasElement) => {
    const ext = c.getContext('webgl2')!.getExtension('WEBGL_lose_context')!
    ext.loseContext()
    await new Promise(r => setTimeout(r, 300))
    ext.restoreContext()
    await new Promise(r => setTimeout(r, 500))
  })
  expect(await page.locator('canvas.gl').evaluate((c: HTMLCanvasElement) => c.getContext('webgl2')!.isContextLost())).toBe(false)
  expect(errors).toEqual([])
})

test('préférence « moins d’animations » changée à chaud, dans les deux sens', async ({ page }) => {
  const errors = watchConsole(page)
  await open(page)
  await expect(page.locator('#about .title .word').first()).toBeAttached()
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(page.locator('#about .title .word')).toHaveCount(0)
  await expect(page.locator('canvas.gl')).toHaveCount(1)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await expect(page.locator('#about .title .word').first()).toBeAttached()
  await expect(page.locator('canvas.gl')).toHaveCount(1)
  expect(errors).toEqual([])
})

test('mouvement réduit : la scène est immobile hors défilement', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await open(page)
  await page.mouse.move(100, 100)
  await page.waitForTimeout(1000)
  const a = await page.screenshot()
  await page.mouse.move(900, 500)
  await page.waitForTimeout(1000)
  const b = await page.screenshot()
  expect(b.equals(a)).toBe(true)
})

test('dix allers-retours : un seul canvas, aucun contexte accumulé', async ({ page }) => {
  test.slow()
  const errors = watchConsole(page)
  await open(page)
  const push = (path: string) => page.evaluate((p) => (document.querySelector('#__nuxt') as any).__vue_app__.config.globalProperties.$router.push(p), path)
  for (let i = 0; i < 10; i++) {
    // Laisse la View Transition se finir : l'enchaîner la ferait rejeter (bruit hors sujet).
    await push('/articles'); await expect(page.locator('canvas.gl')).toHaveCount(0); await page.waitForTimeout(1500)
    await push('/'); await expect(page.locator('canvas.gl')).toHaveCount(1); await page.waitForTimeout(1500)
  }
  expect(errors).toEqual([])
})

test('le tampon du canvas suit la taille de la fenêtre', async ({ page }) => {
  await open(page)
  await page.setViewportSize({ width: 768, height: 1024 })
  await expect.poll(() => page.locator('canvas.gl').evaluate((c: HTMLCanvasElement) => c.width / innerWidth)).toBeCloseTo(Math.min(await page.evaluate(() => devicePixelRatio), 2), 1)
})

/* ---- Convergence (T038-T043) ---- */
for (const [w, h, dy] of [[390, 844, 150], [1440, 900, 450]] as const) {
  test(`${w}×${h} : les cartes à l’écran restent visibles quand le titre sort par le haut`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: h })
    await open(page)
    await jump(page, 'projets')
    const card = page.locator('#projets .cards [data-enter]').last()
    await expect(page.locator('#projets .cards [data-enter]').first()).toHaveCSS('opacity', '1')
    await page.evaluate((d) => window.scrollBy({ top: d, behavior: 'instant' }), dy)
    await page.waitForTimeout(1200)
    await expect(card).toHaveCSS('opacity', '1')
  })
}

test('menu mobile en thème clair : liens en contraste AA', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' })
  await page.setViewportSize({ width: 390, height: 844 })
  await open(page)
  await page.locator('.nav-toggle').click()
  await page.waitForTimeout(600)
  const ratios = await page.locator('.nav-sheet a').evaluateAll((links) => {
    const rgb = (c: string) => {
      const x = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!
      x.fillStyle = getComputedStyle(document.body).backgroundColor; x.fillRect(0, 0, 1, 1)
      x.fillStyle = c; x.fillRect(0, 0, 1, 1)
      return [...x.getImageData(0, 0, 1, 1).data].slice(0, 3)
    }
    const lum = (c: number[]) => c.map((v) => v / 255).map((v) => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
      .reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i]!, 0)
    const bg = lum(rgb(getComputedStyle(links[0]!.parentElement!).backgroundColor))
    return links.map((a) => { const [hi, lo] = [lum(rgb(getComputedStyle(a).color)), bg].sort((p, q) => q - p); return (hi! + 0.05) / (lo! + 0.05) })
  })
  expect(Math.min(...ratios)).toBeGreaterThanOrEqual(4.5)
})

test('le titre de Méthode se révèle par lignes', async ({ page }) => {
  await open(page)
  await expect.poll(() => page.locator('#methode .plan-title .word').first().evaluate((w) => getComputedStyle(w).opacity)).toBe('0')
  await jump(page, 'methode')
  await expect.poll(() => page.locator('#methode .plan-title .word').first().evaluate((w) => getComputedStyle(w).opacity)).toBe('1')
})

test('aucun contexte WebGL ne reste actif hormis celui de la scène', async ({ page }) => {
  await page.addInitScript(() => {
    const all = new Set<WebGLRenderingContext>()
    ;(window as any).__gl = () => [...all].filter((c) => !c.isContextLost()).length
    const get = HTMLCanvasElement.prototype.getContext as any
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
      const c = get.call(this, type, ...rest)
      if (c && type.startsWith('webgl')) all.add(c)
      return c
    } as any
  })
  await open(page)
  await expect.poll(() => page.evaluate(() => (window as any).__gl())).toBe(1)
})

test('cadence bridée : le palier baisse la résolution, puis est annulé faute de gain', async ({ page }) => {
  await page.addInitScript(() => {
    const raf = window.requestAnimationFrame.bind(window)
    window.requestAnimationFrame = (f) => raf(() => setTimeout(() => f(performance.now()), 40))
  })
  // Le moteur décide en images (dt plafonné à 0,05 s), pas en secondes : sur une machine sans
  // GPU, un palier prend bien plus de 1,5 s. Petit écran et attente large.
  test.slow()
  await page.setViewportSize({ width: 360, height: 640 })
  await open(page)
  const ratio = () => page.locator('canvas.gl').evaluate((c: HTMLCanvasElement) => +(c.width / innerWidth / Math.min(devicePixelRatio, 2)).toFixed(2))
  await expect.poll(ratio, { timeout: 40000, intervals: [100] }).toBe(0.75)
  await expect.poll(ratio, { timeout: 40000, intervals: [100] }).toBe(1)
})

/* ---- Revue de code (T046, T047) ---- */
test('le pied de page reste lisible si les scripts ne chargent pas', async ({ page }) => {
  await page.route('**/_nuxt/**/*.js', (r) => r.abort())
  await page.goto('/')
  await expect(page.locator('.ftr')).toHaveCSS('visibility', 'visible', { timeout: 8000 })
})

test('changer la préférence à chaud conserve la position de défilement', async ({ page }) => {
  await open(page)
  await jump(page, 'ia')
  await page.waitForTimeout(400)
  const at = await scrollY(page)
  for (const reducedMotion of ['reduce', 'no-preference'] as const) {
    await page.emulateMedia({ reducedMotion })
    await page.waitForTimeout(1000)
    expect(Math.abs((await scrollY(page)) - at)).toBeLessThan(50)
  }
})

test('carte sans destination : ni lien, ni curseur « ouvrir », ni zoom', async ({ page }) => {
  await open(page)
  await jump(page, 'projets')
  await page.evaluate(() => {
    const data = (document.querySelector('#__nuxt') as any).__vue_app__.config.globalProperties.$nuxt._asyncData.home.data
    const { content } = data.value
    data.value = { ...data.value, content: { ...content, projets: { ...content.projets, items: content.projets.items.map((it: object) => ({ ...it, detail: undefined })) } } }
  })
  await page.waitForTimeout(1500)
  const cards = page.locator('#projets .card')
  await expect(cards).toHaveCount(3)
  await expect(page.locator('.cards a, .cards .card[href], .cards .card[tabindex], .cards [data-cursor], .cards .parrow')).toHaveCount(0)
  await cards.first().hover()
  await page.waitForTimeout(600)
  await expect(cards.first()).toHaveCSS('scale', 'none')
  await expect(page.locator('.cur-coord .act')).not.toContainText(/ouvrir/i)
})

/** Les cartes embarquées sont en lecture seule : donne une destination à la première. */
const linkFirstCard = async (page: Page, href: string) => {
  await page.evaluate((href) => {
    const data = (document.querySelector('#__nuxt') as any).__vue_app__.config.globalProperties.$nuxt._asyncData.home.data
    const { content } = data.value
    const items = content.projets.items.map((it: object, i: number) => i ? it : { ...it, href, detail: undefined })
    data.value = { ...data.value, content: { ...content, projets: { ...content.projets, items } } }
  }, href)
  await expect(page.locator('#projets a.card')).toHaveAttribute('href', href)
  await page.waitForTimeout(1500) // entrée en cascade terminée
}

test('navigateur sans :has() : le curseur fonctionne toujours', async ({ page }) => {
  await page.addInitScript(() => {
    const closest = Element.prototype.closest
    Element.prototype.closest = function (this: Element, s: string) {
      if (s.includes(':has(')) throw new SyntaxError('sélecteur non pris en charge')
      return closest.call(this, s)
    } as typeof closest
  })
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await open(page)
  await jump(page, 'projets')
  await page.waitForTimeout(800)
  await page.locator('#projets .card').first().hover()
  await page.waitForTimeout(300)
  expect(errors).toEqual([])
})

test('carte liée : le clic souris suit le lien', async ({ page }) => {
  await open(page)
  await jump(page, 'projets')
  await linkFirstCard(page, '/parcours')
  await page.locator('#projets a.card').click()
  await expect(page).toHaveURL(/\/parcours$/)
})

test('carte liée : la lancer ne suit pas le lien', async ({ page }) => {
  await open(page)
  await jump(page, 'projets')
  await linkFirstCard(page, '/parcours')
  const box = (await page.locator('#projets a.card').boundingBox())!
  const x = box.x + box.width / 2, y = box.y + box.height / 2
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x + 120, y + 40, { steps: 8 })
  await expect.poll(() => page.locator('#projets .atropos').first().evaluate(el => (el as HTMLElement).style.transform)).toContain('translate')
  await page.mouse.up()
  await page.waitForTimeout(800)
  await expect(page).toHaveURL(/\/$/)
})

test('carte liée : relâchée hors de la carte avant le seuil, elle ne suit pas la souris', async ({ page }) => {
  await open(page)
  await jump(page, 'projets')
  await linkFirstCard(page, '/parcours')
  const card = page.locator('#projets .atropos').first()
  const box = (await card.boundingBox())!
  const x = box.x + box.width / 2, y = box.y + box.height / 2
  // Appui sur la carte, relâchement ailleurs, sans avoir atteint le seuil de capture.
  await card.dispatchEvent('pointerdown', { clientX: x, clientY: y, pointerId: 1 })
  await page.locator('body').dispatchEvent('pointerup', { pointerId: 1 })
  await page.mouse.move(x + 100, y + 40, { steps: 5 }) // survol, bouton relâché
  await page.waitForTimeout(1500)
  expect(await page.locator('#projets .atropos').first().evaluate(el => (el as HTMLElement).style.transform)).toBe('')
})
