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

for (const [width, height] of VIEWPORTS) {
  test(`CLS < 0,1 au chargement à ${width}×${height}`, async ({ page }) => {
    await page.addInitScript(() => {
      (window as any).__cls = 0
      new PerformanceObserver((list) => {
        for (const e of list.getEntries() as any[]) if (!e.hadRecentInput) (window as any).__cls += e.value
      }).observe({ type: 'layout-shift', buffered: true })
    })
    await page.setViewportSize({ width, height })
    await page.goto('/')
    await expect(page.locator('.content')).toHaveAttribute('style', /--footer-h/)
    await page.waitForTimeout(1500)
    expect(await page.evaluate(() => (window as any).__cls)).toBeLessThan(0.1)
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
