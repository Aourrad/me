import { test, expect, type Page } from '@playwright/test'
import { spawn, type ChildProcess } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { createServer, type Server } from 'node:http'

const shipped = JSON.parse(readFileSync('shared/services.json', 'utf8')) as Record<string, any>[]
const drafts = JSON.parse(readFileSync('backend/database/data/services-drafts.json', 'utf8')) as Record<string, any>[]
const shop = drafts.find(s => s.slug === 'e-commerce')!

// Second serveur devant une fausse API, dont la liste change comme dans l'admin.
const API = 'http://localhost:3219'
const SITE = 'http://localhost:3220'
const FORM = {
  open: true, retentionMonths: 12, limits: {}, budgets: [], stages: [{ slug: 'idee', label: 'Une idée' }],
  legal: null, types: [{ slug: 'application-web', label: 'Application web' }, { slug: 'e-commerce', label: 'Boutique en ligne' }],
}
let list: unknown = shipped
let studies: unknown = []
let api: Server
let server: ChildProcess

test.describe.configure({ mode: 'serial' })
test.beforeAll(async () => {
  api = createServer((req, res) => {
    const body = req.url === '/api/v1/services' ? list : req.url === '/api/v1/project-requests/form' ? FORM
      : req.url === '/api/v1/case-studies' ? studies : req.url === '/api/v1/articles' ? [] : undefined
    res.writeHead(body === undefined ? 500 : 200, { 'content-type': 'application/json' })
    res.end(JSON.stringify(body ?? {}))
  })
  await new Promise<void>(done => api.listen(3219, done))
  server = spawn('node', ['.output/server/index.mjs'], {
    env: { ...process.env, PORT: '3220', NUXT_API_INTERNAL_BASE: API, NUXT_PUBLIC_API_BASE: '', NUXT_PUBLIC_CMS_ENABLED: 'true' },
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
// Sans les scripts : le payload contient toute la fiche et masquerait un texte non rendu.
const dom = (body: string) => body.replace(/<script[\s\S]*?<\/script>/g, '')
const ld = (body: string) => [...body.matchAll(/<script type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)].map(m => JSON.parse(m[1]!))

test('de l’accueil au formulaire : fiche ouverte, prestation cochée, consultation comptée', async ({ page }) => {
  await edge(page)
  await page.addInitScript(() => {
    ;(window as any).__events = []
    ;(window as any).umami = { track: (...a: unknown[]) => (window as any).__events.push(a) }
  })
  await page.goto(`${SITE}/`)
  await expect(page.locator('.content')).toHaveAttribute('style', /--footer-h/)
  await expect(page.locator('#about .services a')).toHaveCount(5)
  await page.locator('.hero-actions a', { hasText: 'Découvrir mes services' }).click()
  await page.waitForURL('**/services')
  await expect(page.locator('main a[href="/services/application-web"]')).toHaveCSS('text-decoration-line', 'none')
  await page.locator('main a[href="/services/application-web"]').click()
  await expect(page.locator('h1')).toHaveText('Une application adaptée à votre besoin')
  expect(await page.evaluate(() => (window as any).__events)).toContainEqual(['service-consulte', { categorie: 'application-web' }])
  // Encre sombre dans les deux thèmes : le style des liens de PageShell ne doit pas l'emporter.
  await expect(page.locator('main .cta')).toHaveCSS('color', 'rgb(6, 8, 16)')
  await page.locator('main .cta').click()
  await page.waitForURL('**/contact?type=application-web')
  await expect(page.locator('input[value="application-web"]')).toBeChecked()
})

test('chaque fiche : texte au serveur, un H1, titre, description et données structurées propres', async ({ request }) => {
  const seen = new Set<string>()
  for (const s of shipped) {
    const body = await (await request.get(`/services/${s.slug}`)).text()
    expect(body.match(/<h1[\s>]/g), s.slug).toHaveLength(1)
    for (const text of [s.lead, s.offers[0], s.steps[0].p, s.costs[0].p, s.faq[0].a, ...s.body.split('\n\n')]) expect(dom(body), s.slug).toContain(text)
    const levels = [...body.matchAll(/<h([1-6])[\s>]/g)].map(m => Number(m[1]))
    levels.slice(1).forEach((h, i) => expect(h - levels[i]!).toBeLessThanOrEqual(1))
    const data = ld(body)
    expect(data.map(d => d['@type']).sort()).toEqual(['BreadcrumbList', 'FAQPage', 'Service'])
    expect(data.find(d => d['@type'] === 'BreadcrumbList').itemListElement).toHaveLength(3)
    seen.add(body.match(/<title>(.*?)<\/title>/)![1]!).add(body.match(/<meta name="description" content="([^"]*)"/)![1]!)
  }
  expect(seen.size).toBe(shipped.length * 2)
})

test('hébergement : mesures de protection avec leur mention, depuis la Stack ; absentes ailleurs', async ({ page, request }) => {
  await page.setViewportSize({ width: 360, height: 640 })
  await page.goto('/')
  await page.locator('#stack .stack-link').click()
  await page.waitForURL('**/services/infrastructure-hebergement#protection')
  await expect(page.locator('#protection')).toBeInViewport()
  const rows = page.locator('#protection ~ .rows').first().locator('li')
  await expect(rows).toHaveCount(11)
  for (const scope of await rows.locator('.scope').allTextContents()) expect(['Inclus', 'En option', 'Facturé par un fournisseur', 'À étudier ensemble']).toContain(scope)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360)
  expect(await (await request.get('/services/application-web')).text()).not.toContain('id="protection"')
})

test('publier et dépublier : liste, accueil, plan du site et fiche suivent', async ({ request }) => {
  const read = async (path: string) => (await request.get(`${SITE}${path}`)).text()
  expect((await request.get(`${SITE}/services/e-commerce`, html)).status()).toBe(404)
  list = [shop, ...shipped.filter(s => s.slug !== 'application-web')]
  expect(dom(await (await request.get(`${SITE}/services/e-commerce`)).text())).toContain(shop.lead)
  for (const path of ['/', '/services', '/sitemap.xml']) {
    const body = await read(path)
    expect(body, path).toContain('/services/e-commerce')
    expect(body, path).not.toContain('/services/application-web')
  }
  expect((await request.get(`${SITE}/services/application-web`, html)).status()).toBe(404)
  // Le lien de la Stack ne mène jamais à une fiche sans mesures.
  expect(await read('/')).toContain('infrastructure-hebergement#protection')
  list = shipped.map(s => ({ ...s, protection: null }))
  expect(await read('/')).not.toContain('#protection')
})

test('un texte hostile saisi dans l’admin reste du texte', async ({ page }) => {
  const evil = '</script><img src=x onerror="window.__xss=1">'
  list = [{ ...shipped[0], name: evil, need: evil, body: evil, description: evil, offers: [evil], faq: [{ q: evil, a: evil }] }]
  for (const path of ['/', '/services', `/services/${shipped[0]!.slug}`]) {
    await page.goto(`${SITE}${path}`)
    await expect(page.locator('body')).toContainText('onerror')
    expect(await page.evaluate(() => (window as any).__xss), path).toBeUndefined()
    expect(await page.locator('img[src="x"]').count(), path).toBe(0)
  }
})

test('fiche dépubliée puis panne : elle ne réapparaît nulle part, et tout revient avec le CMS', async ({ request }) => {
  const gone = '/services/application-web'
  list = shipped.filter(s => s.slug !== 'application-web')
  expect((await request.get(`${SITE}${gone}`, html)).status()).toBe(404)
  for (list of [undefined, [{ slug: 'x' }]]) {
    for (const path of [gone, '/services/creation-site-internet', '/services', '/sitemap.xml']) {
      const res = await request.get(`${SITE}${path}`, html)
      expect(res.status(), path).toBe(503)
      expect(await res.text(), path).not.toContain(shipped[1]!.lead)
    }
    const home = await request.get(`${SITE}/`)
    expect(home.status()).toBe(200)
    expect(await home.text()).not.toContain(gone)
    const services = await (await request.get(`${SITE}/services`, html)).text()
    expect(services).toContain('momentanément indisponible')
    expect(services).toContain('href="/contact"')
  }
  list = shipped
  studies = undefined // une seule liste manquante suffit à rendre le plan incomplet
  expect((await request.get(`${SITE}/sitemap.xml`)).status()).toBe(503)
  studies = []
  expect(await (await request.get(`${SITE}/sitemap.xml`)).text()).toContain(`${gone}</loc>`)
  expect(dom(await (await request.get(`${SITE}${gone}`)).text())).toContain(shipped[1]!.lead)
})

test('aucune prestation publiée : la page oriente vers le formulaire, l’accueil n’affiche pas d’aperçu', async ({ request }) => {
  list = []
  const page = await (await request.get(`${SITE}/services`)).text()
  expect(page).not.toContain('href="/services/')
  expect(page).toContain('href="/contact"')
  expect(await (await request.get(`${SITE}/`)).text()).not.toContain('Ce que je peux faire pour vous')
})

test('sans API : cinq fiches, 404 pour un brouillon ou une adresse inconnue', async ({ request }) => {
  expect((await (await request.get('/services')).text()).match(/href="\/services\/[a-z-]+"/g)).toHaveLength(5)
  for (const slug of ['e-commerce', 'inconnue']) expect((await request.get(`/services/${slug}`, html)).status()).toBe(404)
})
