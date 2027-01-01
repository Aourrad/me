import { test, expect, type Page } from '@playwright/test'
import { spawn, type ChildProcess } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { createServer, type Server } from 'node:http'

const read = (f: string) => JSON.parse(readFileSync(f, 'utf8'))
const shipped = read('shared/case-studies.json') as Record<string, any>[]
const home = read('shared/home-content.json')
const services = read('shared/services.json')
const sso = (read('backend/database/data/case-studies-drafts.json') as Record<string, any>[]).find(s => s.slug === 'identite-centralisee')!

// Second serveur devant une fausse API, dont la liste change comme dans l'admin.
const API = 'http://localhost:3223'
const SITE = 'http://localhost:3224'
const FORM = {
  open: true, retentionMonths: 12, limits: {}, budgets: [], stages: [{ slug: 'idee', label: 'Une idée' }],
  legal: null, types: [{ slug: 'creation-site-internet', label: 'Site internet' }, { slug: 'application-web', label: 'Application web' }],
}
let list: unknown = shipped
let api: Server
let server: ChildProcess

test.describe.configure({ mode: 'serial' })
test.beforeAll(async () => {
  api = createServer((req, res) => {
    const body = ({ '/api/v1/case-studies': list, '/api/v1/home': home, '/api/v1/services': services, '/api/v1/articles': [], '/api/v1/project-requests/form': FORM } as Record<string, unknown>)[req.url!]
    res.writeHead(body === undefined ? 500 : 200, { 'content-type': 'application/json' })
    res.end(JSON.stringify(body ?? {}))
  })
  await new Promise<void>(done => api.listen(3223, done))
  server = spawn('node', ['.output/server/index.mjs'], {
    env: { ...process.env, PORT: '3224', NUXT_API_INTERNAL_BASE: API, NUXT_PUBLIC_API_BASE: '', NUXT_PUBLIC_CMS_ENABLED: 'true' },
    stdio: 'ignore',
  })
  await expect.poll(() => fetch(`${SITE}/robots.txt`).then(r => r.ok, () => false)).toBe(true)
})
test.afterEach(() => { list = shipped })
test.afterAll(async () => {
  server.kill()
  api.closeAllConnections()
  await new Promise(done => api.close(done))
})

const edge = (page: Page) => page.route(`${SITE}/api/v1/**`, async route =>
  route.fulfill({ response: await route.fetch({ url: route.request().url().replace(SITE, API) }) }))
const html = { headers: { accept: 'text/html' } }
const dom = (body: string) => body.replace(/<script[\s\S]*?<\/script>/g, '')
const ready = (page: Page) => expect(page.locator('.content')).toHaveAttribute('style', /--footer-h/)

test('de l’accueil au formulaire : étude ouverte, prestation cochée, consultation comptée', async ({ page }) => {
  await edge(page)
  await page.addInitScript(() => {
    ;(window as any).__events = []
    ;(window as any).umami = { track: (...a: unknown[]) => (window as any).__events.push(a) }
  })
  await page.goto(`${SITE}/`)
  await ready(page)
  await page.locator('#projets .studies a').click()
  await page.waitForURL('**/projets/epure')
  await expect(page.locator('h1')).toHaveText(shipped[0]!.title)
  expect(await page.evaluate(() => (window as any).__events)).toContainEqual(['etude-consultee', { etude: 'epure' }])
  await expect(page.locator('main .cta')).toHaveCSS('color', 'rgb(6, 8, 16)')
  await page.locator('main .cta').click()
  await page.waitForURL('**/contact?type=creation-site-internet')
  await expect(page.locator('input[value="creation-site-internet"]')).toBeChecked()
})

test('départ depuis la fenêtre d’un projet : « Accueil » retrouve la carte, fenêtre fermée', async ({ page }) => {
  list = [...shipped, sso]
  await edge(page)
  await page.goto(`${SITE}/`)
  await ready(page)
  const card = page.locator('#projets .card', { hasText: home.projets.items.find((p: any) => p.href === '/projets/identite-centralisee').h }).locator('.more')
  await card.evaluate(el => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
  await page.waitForTimeout(500)
  const at = await page.evaluate(() => scrollY)
  // Ouverte depuis une autre carte, puis le carrousel : c'est la carte de la fiche lue qui compte.
  await page.locator('#projets .more').nth(1).evaluate((el: HTMLElement) => el.click()) // sans défiler jusqu'à elle
  await page.getByRole('button', { name: 'Projet précédent' }).click()
  await page.evaluate(() => { (window as any).__spa = true })
  await page.locator('dialog[open] .slide:not([inert]) .link').click()
  await page.waitForURL('**/projets/identite-centralisee')
  await page.locator('.trail a', { hasText: 'Accueil' }).click()
  await ready(page)
  await expect(card).toBeFocused()
  expect(Math.abs(await page.evaluate(() => scrollY) - at)).toBeLessThanOrEqual(2)
  await expect(page.locator('dialog[open]')).toHaveCount(0)
  // Aucune page rechargée, défilement rendu.
  expect(await page.evaluate(() => [(window as any).__spa, document.documentElement.style.overflow])).toEqual([true, ''])
})

test('mobile, carte de la fiche lue hors de l’écran : elle est ramenée à l’écran au retour', async ({ page }) => {
  list = [...shipped, sso]
  await edge(page)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(`${SITE}/`)
  await ready(page)
  const more = page.locator('#projets .more')
  await more.nth(1).evaluate(el => scrollBy({ top: el.getBoundingClientRect().top - 60, behavior: 'instant' }))
  await expect(more.first()).not.toBeInViewport()
  await more.nth(1).evaluate((el: HTMLElement) => el.click())
  await page.getByRole('button', { name: 'Projet précédent' }).click()
  await page.locator('dialog[open] .slide:not([inert]) .link').click()
  await page.waitForURL('**/projets/identite-centralisee')
  await page.locator('.trail a', { hasText: 'Accueil' }).click()
  await ready(page)
  await expect(more.first()).toBeFocused()
  await expect(more.first()).toBeInViewport()
})

test('le fil d’Ariane ramène aux réalisations de l’accueil', async ({ page }) => {
  await page.goto('/projets/epure')
  await page.locator('.trail a', { hasText: 'Réalisations' }).click()
  await page.waitForURL('**/#projets')
  await expect(page.locator('#projets .title')).toBeInViewport()
})

test('étude : tout le texte au serveur, simple puis technique, un H1, titres sans saut, données structurées', async ({ request }) => {
  const s = shipped[0]!
  const body = await (await request.get('/projets/epure')).text()
  const page = dom(body)
  const texts = [s.lead, ...[s.context, s.problem, s.audience, s.role, s.solution, s.architecture, s.lessons, s.next].flatMap(t => t.split('\n\n')),
    ...s.results, ...s.constraints, ...s.tools, ...[...s.decisions, ...s.difficulties].flatMap((d: any) => [d.k, d.p])]
  for (const text of texts) expect(page, text).toContain(text)
  expect(page.indexOf(s.results[0])).toBeLessThan(page.indexOf(s.constraints[0]))
  expect(page.match(/<h1[\s>]/g)).toHaveLength(1)
  const levels = [...page.matchAll(/<h([1-6])[\s>]/g)].map(m => Number(m[1]))
  levels.slice(1).forEach((h, i) => expect(h - levels[i]!).toBeLessThanOrEqual(1))
  expect([...body.matchAll(/<script type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)].map(m => JSON.parse(m[1]!)['@type']).sort()).toEqual(['BreadcrumbList', 'CreativeWork'])
  expect(body).toContain(`<meta name="description" content="${s.description}"`)
})

test('un brouillon n’a ni page ni lien ; publié, sa carte, la liste et le plan du site y mènent', async ({ page, request }) => {
  await edge(page)
  const url = `${SITE}/projets/${sso.slug}`
  const openCard = async () => {
    await page.goto(`${SITE}/`)
    await ready(page)
    await page.locator('#projet-more-0').click()
    await expect(page.locator('#fiche-0')).toBeVisible()
  }
  expect((await request.get(url, html)).status()).toBe(404)
  expect(await (await request.get(`${SITE}/sitemap.xml`)).text()).not.toContain(sso.slug)
  await openCard()
  await expect(page.locator('dialog .link')).toHaveCount(0)

  list = [...shipped, sso]
  expect(await (await request.get(`${SITE}/sitemap.xml`)).text()).toContain(`/projets/${sso.slug}</loc>`)
  await openCard()
  await expect(page.locator('#projets .studies a')).toHaveCount(2)
  await page.locator('dialog .link').click()
  await page.waitForURL(url)
  await expect(page.locator('h1')).toHaveText(sso.title)
  // Rubriques vides : ni titre ni bloc.
  await expect(page.locator('main :is(h2, h3)')).toHaveText(['Le problème', 'Mon rôle', 'La solution', 'Ce que l’on peut vérifier', 'Pour aller plus loin, côté technique', 'Technologies', 'Prestations liées'])
})

test('étude sans rien de technique ni prestation : pas de partie vide, formulaire sans catégorie', async ({ page }) => {
  await edge(page)
  list = [{ ...sso, tools: [], results: [], services: [] }]
  await page.goto(`${SITE}/projets/${sso.slug}`)
  await expect(page.locator('main :is(h2, h3)')).toHaveText(['Le problème', 'Mon rôle', 'La solution'])
  await expect(page.locator('main .cta')).toHaveAttribute('href', '/contact')
})

test('un texte hostile saisi dans l’admin reste du texte', async ({ page }) => {
  await edge(page)
  const evil = '</script><img src=x onerror="window.__xss=1">'
  list = [{ ...shipped[0], name: evil, title: evil, description: evil, problem: evil, tools: [evil], decisions: [{ k: evil, p: evil }] }]
  for (const path of ['/', '/projets/epure']) {
    await page.goto(`${SITE}${path}`)
    await expect(page.locator('body')).toContainText('onerror')
    expect(await page.evaluate(() => (window as any).__xss), path).toBeUndefined()
    expect(await page.locator('img[src="x"]').count(), path).toBe(0)
  }
})

test('étude dépubliée puis panne : 503 et aucun lien, jamais la copie embarquée', async ({ request }) => {
  list = []
  expect((await request.get(`${SITE}/projets/epure`, html)).status()).toBe(404)
  for (list of [undefined, [{ slug: 'x' }]]) {
    for (const path of ['/projets/epure', `/projets/${sso.slug}`, '/sitemap.xml']) {
      const res = await request.get(`${SITE}${path}`, html)
      expect(res.status(), path).toBe(503)
      expect(await res.text(), path).not.toContain(shipped[0]!.lead)
    }
    expect(await (await request.get(`${SITE}/`)).text()).not.toContain('/projets/epure')
  }
})

test('aucune étude publiée : pas de liste sur l’accueil ; sans API, un brouillon répond 404', async ({ request }) => {
  list = []
  expect(dom(await (await request.get(`${SITE}/`)).text())).not.toContain('Études de cas')
  expect((await request.get(`/projets/${sso.slug}`, html)).status()).toBe(404)
})
