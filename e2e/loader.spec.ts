import { test, expect, type Page } from '@playwright/test'
import { readdirSync, statSync } from 'node:fs'

// Le moteur est le seul fichier de cette taille.
const DIR = '.output/public/_nuxt'
const engine = () => readdirSync(DIR).find(f => f.endsWith('.js') && statSync(`${DIR}/${f}`).size > 400_000)!

interface Seen { on: number[], off: number[] }
const seen = (page: Page) => page.evaluate(() => (window as any).__motif as Seen)
const mark = (page: Page, name: string) => page.evaluate(n => performance.getEntriesByName(n)[0]?.startTime ?? 0, name)
const engineDelay = (page: Page, ms: number) => page.route(`**/${engine()}`, async (route) => {
  await new Promise(r => setTimeout(r, ms))
  await route.continue().catch(() => {}) // page quittée entre-temps
})

let problems: string[]
test.beforeEach(async ({ page }) => {
  problems = []
  page.on('pageerror', e => problems.push(e.message))
  await page.addInitScript(() => {
    const m: { on: number[], off: number[] } = (window as any).__motif = { on: [], off: [] }
    const is = (n: Node) => (n as Element).classList?.contains('motif')
    new MutationObserver(list => list.forEach((r) => {
      r.addedNodes.forEach((n) => { if (is(n)) m.on.push(performance.now()) })
      r.removedNodes.forEach((n) => { if (is(n)) m.off.push(performance.now()) })
    })).observe(document, { childList: true, subtree: true })
  })
})
test.afterEach(() => expect(problems).toEqual([]))

test('moteur lent : motif sous le contenu, retiré à la première image, pas rejoué au retour', async ({ page }) => {
  await engineDelay(page, 1500)
  await page.goto('/')
  const motif = page.locator('.motif')
  await expect(motif.locator('i').first()).toBeVisible()
  await expect(motif).toHaveAttribute('aria-hidden', 'true')
  await page.locator('.hero-actions > .cta').click({ trial: true })
  await expect.poll(() => mark(page, 'scene-frame'), { timeout: 15_000 }).toBeGreaterThan(0)
  await expect(motif).toHaveCount(0)
  expect(await mark(page, 'scene-context')).toBeGreaterThanOrEqual(await mark(page, 'scene-module'))
  expect(await mark(page, 'scene-frame')).toBeGreaterThan(await mark(page, 'scene-context'))

  await page.locator('.hero-actions > .cta').click()
  // Seuil ramené à zéro : au retour, le moteur en cache pourrait sinon le devancer.
  await page.evaluate(() => { const native = window.setTimeout; window.setTimeout = ((f: TimerHandler, ms?: number, ...a: unknown[]) => native(f, ms === 150 ? 0 : ms, ...a)) as typeof setTimeout })
  await page.getByRole('link', { name: '← Accueil' }).click()
  await expect(page.locator('canvas.gl')).toBeAttached()
  await expect.poll(() => page.evaluate(() => performance.getEntriesByName('scene-frame').length), { timeout: 15_000 }).toBe(2)
  expect((await seen(page)).on).toHaveLength(1)
})

test('moteur prêt avant le seuil : aucun flash', async ({ page }) => {
  // Seuil étiré : même ici, sans carte graphique, la première image arrive avant lui.
  await page.addInitScript(() => {
    const native = window.setTimeout
    window.setTimeout = ((f: TimerHandler, ms?: number, ...a: unknown[]) => native(f, ms === 150 ? 8000 : ms === 3000 ? 20_000 : ms, ...a)) as typeof setTimeout
  })
  await page.goto('/')
  await expect.poll(() => mark(page, 'scene-frame'), { timeout: 7000 }).toBeGreaterThan(0)
  await page.waitForTimeout(8500)
  expect((await seen(page)).on).toEqual([])
})

test('plus de 3 s : le motif part, la scène arrive ensuite sans lui', async ({ page }) => {
  await engineDelay(page, 5000)
  await page.goto('/')
  await expect.poll(async () => (await seen(page)).off.length, { timeout: 10_000 }).toBe(1)
  const { on, off } = await seen(page)
  expect(off[0]! - on[0]!).toBeLessThan(3300)
  expect(await mark(page, 'scene-frame')).toBe(0)
  await expect.poll(() => mark(page, 'scene-frame'), { timeout: 15_000 }).toBeGreaterThan(0)
  expect((await seen(page)).on).toHaveLength(1)
})

test('moteur introuvable : motif retiré, page utilisable', async ({ page }) => {
  await page.route(`**/${engine()}`, async (route) => {
    await new Promise(r => setTimeout(r, 800))
    await route.abort()
  })
  await page.goto('/')
  await expect.poll(async () => (await seen(page)).off.length).toBe(1)
  const { on, off } = await seen(page)
  expect(off[0]! - on[0]!).toBeLessThan(2000) // retiré par l'échec, pas par la limite de 3 s
  await page.locator('.hero-actions > .cta').click()
  await expect(page).toHaveURL(/\/contact$/)
})

test('sans WebGL : jamais de motif', async ({ page }) => {
  await page.addInitScript(() => {
    const native = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...a: unknown[]) {
      return type.startsWith('webgl') ? null : (native as any).call(this, type, ...a)
    } as typeof native
  })
  await page.goto('/')
  await expect(page.locator('canvas.gl')).toBeAttached()
  await page.waitForTimeout(600)
  expect((await seen(page)).on).toEqual([])
})

test('mouvement réduit : jamais de motif', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await engineDelay(page, 1000)
  await page.goto('/')
  await expect.poll(() => mark(page, 'scene-frame'), { timeout: 15_000 }).toBeGreaterThan(0)
  expect((await seen(page)).on).toEqual([])
})

test('mouvement réduit activé pendant l’attente : motif retiré sans attendre', async ({ page }) => {
  // Limite de 3 s étirée : ce n'est pas elle qui retire le motif.
  await page.addInitScript(() => {
    const native = window.setTimeout
    window.setTimeout = ((f: TimerHandler, ms?: number, ...a: unknown[]) => native(f, ms === 3000 ? 20_000 : ms, ...a)) as typeof setTimeout
  })
  await engineDelay(page, 10_000)
  await page.goto('/')
  await expect(page.locator('.motif i').first()).toBeVisible()
  await page.emulateMedia({ reducedMotion: 'reduce' }) // la page est remontée (app.vue)
  await expect(page.locator('.motif')).toHaveCount(0)
})

test('voile du titre : présent avec le titre, retiré quand il ressort, de retour avec lui', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('.content')).toHaveAttribute('style', /--footer-h/)
  const state = () => page.locator('#about .title').evaluate(el => [
    getComputedStyle(el.querySelector('.word')!).opacity, getComputedStyle(el, '::before').opacity])
  const go = (id: string) => page.locator(`#${id}`).evaluate(el => el.scrollIntoView({ behavior: 'instant' }))
  await expect.poll(state).toEqual(['0', '0'])
  for (let i = 0; i < 2; i++) {
    await go('about')
    await expect.poll(state).toEqual(['1', '1'])
    await go('hero')
    await expect.poll(state).toEqual(['0', '0'])
  }
})

test('départ avant l’arrivée du moteur : ni scène ni erreur', async ({ page }) => {
  await engineDelay(page, 2500)
  await page.goto('/')
  await expect(page.locator('.motif i').first()).toBeVisible()
  await page.locator('.hero-actions > .cta').click()
  await expect(page).toHaveURL(/\/contact$/)
  await page.waitForTimeout(3000)
  expect(await mark(page, 'scene-context')).toBe(0)
  await expect(page.locator('.motif')).toHaveCount(0)
})
