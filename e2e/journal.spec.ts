import { test, expect, type Page } from '@playwright/test'
import { spawn, type ChildProcess } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { createServer, type Server } from 'node:http'

// Configuration de production : CMS actif, adresse publique d'API vide (même origine), adresse interne pour le SSR.
const API = 'http://localhost:3215'
const SITE = 'http://localhost:3216'
const card = (slug: string) => ({
  slug, kicker: 'JOURNAL', title: `Article ${slug}`, excerpt: 'Écrit dans l’admin.', date: '2026-07-01',
  author: 'Admin', readingTime: 2, cover: { tone: 'iris', label: null, src: null },
  category: slug === 'panne' ? { key: 'conseils', label: 'Conseils' } : { key: 'devops', label: 'DevOps' },
  service: 'application-web', study: 'epure', locale: 'fr',
})
const SLUGS = ['du-cms', 'panne', 'lent', 'casse']
const HOSTILE = 'Admin</script><i id="evil">'
const LISTS: Record<string, unknown> = {
  '/api/v1/services': JSON.parse(readFileSync('shared/services.json', 'utf8')),
  '/api/v1/case-studies': JSON.parse(readFileSync('shared/case-studies.json', 'utf8')),
}
let listStatus = 200
let published = SLUGS
let api: Server
let server: ChildProcess

test.describe.configure({ mode: 'serial' })
test.beforeAll(async () => {
  api = createServer((req, res) => {
    const json = (status: number, body: unknown) => {
      res.writeHead(status, { 'content-type': 'application/json' })
      res.end(JSON.stringify(body))
    }
    const [, slug] = req.url!.match(/^\/api\/v1\/articles\/(.+)$/) ?? []
    if (req.url === '/api/v1/articles') return json(listStatus, listStatus === 200 ? published.map(card) : {})
    if (LISTS[req.url!]) return json(200, LISTS[req.url!])
    if (slug === 'du-cms') return json(200, { ...card(slug), author: HOSTILE, description: 'Description pour les moteurs.', blocks: [{ type: 'paragraph', html: 'Corps venu du CMS.' }] })
    if (slug === 'panne') return json(500, {})
    if (slug === 'lent') return // jamais de réponse
    if (slug === 'casse') return json(200, '<html>proxy</html>')
    json(404, {})
  })
  await new Promise<void>(done => api.listen(3215, done))
  server = spawn('node', ['.output/server/index.mjs'], {
    env: { ...process.env, PORT: '3216', NUXT_API_INTERNAL_BASE: API, NUXT_PUBLIC_API_BASE: '', NUXT_PUBLIC_CMS_ENABLED: 'true' },
    stdio: 'ignore',
  })
  await expect.poll(() => fetch(`${SITE}/robots.txt`).then(r => r.ok, () => false)).toBe(true)
})
test.afterAll(async () => {
  server.kill()
  api.closeAllConnections()
  await new Promise(done => api.close(done))
})

/** Rôle de l'edge : les appels /api du navigateur arrivent au backend. */
const edge = (page: Page) => page.route(`${SITE}/api/v1/**`, async route =>
  route.fulfill({ response: await route.fetch({ url: route.request().url().replace(SITE, API) }) }))

test('un article écrit dans l’admin s’ouvre au clic puis après actualisation', async ({ page }) => {
  await edge(page)
  await page.goto(`${SITE}/articles`)
  await expect(page.locator('.acard')).toHaveCount(SLUGS.length)
  await page.locator('a[href="/articles/du-cms"]').click()
  await expect(page.locator('h1')).toHaveText('Article du-cms')
  await expect(page.locator('article')).toContainText('Corps venu du CMS.')
  await page.reload()
  await expect(page.locator('h1')).toHaveText('Article du-cms')
})

test('un texte saisi ne sort pas des données structurées', async ({ request }) => {
  const body = await (await request.get(`${SITE}/articles/du-cms`)).text()
  expect(body).not.toContain(HOSTILE)
  const data = [...body.matchAll(/<script type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)].map(m => JSON.parse(m[1]!))
  expect(data.find(d => d['@type'] === 'Article').author.name).toBe(HOSTILE)
})

test('absent, en panne, trop lent ou illisible : quatre statuts distincts, non indexables', async ({ request }) => {
  for (const [slug, status] of [['inconnu', 404], ['panne', 503], ['lent', 504], ['casse', 502]] as const) {
    const res = await request.get(`${SITE}/articles/${slug}`, { headers: { accept: 'text/html' } })
    expect(res.status(), slug).toBe(status)
    expect(await res.text(), slug).toContain('content="noindex"')
  }
})

test('panne pendant la navigation : page d’erreur 503, ni 404 ni démonstration', async ({ page }) => {
  await edge(page)
  await page.goto(`${SITE}/articles`)
  await expect(page.locator('.acard')).toHaveCount(SLUGS.length)
  await page.locator('a[href="/articles/panne"]').click()
  await expect(page.locator('.code')).toHaveText('503')
})

test('liste indisponible : 503, aucun article de démonstration', async ({ request }) => {
  listStatus = 500
  const res = await request.get(`${SITE}/articles`, { headers: { accept: 'text/html' } })
  listStatus = 200
  expect(res.status()).toBe(503)
  expect(await res.text()).not.toContain('bloom-maison-sans-postprocessing')
})

test('métadonnées propres à l’article et liens vers la prestation et le projet', async ({ page }) => {
  await edge(page)
  await page.goto(`${SITE}/articles/du-cms`)
  await expect(page).toHaveTitle('Article du-cms — ÉPURE')
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', 'Description pour les moteurs.')
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `${SITE}/articles/du-cms`)
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', `${SITE}/og-image.png`)
  await expect(page.getByRole('navigation', { name: 'Fil d’Ariane' }).getByRole('link', { name: 'Journal' })).toBeVisible()
  const related = page.getByRole('complementary', { name: 'Pour aller plus loin' })
  await expect(related.locator('a[href="/services/application-web"]')).toBeVisible()
  await expect(related.locator('a[href="/projets/epure"]')).toBeVisible()
})

test('les articles se filtrent par catégorie', async ({ page }) => {
  await edge(page)
  await page.goto(`${SITE}/articles`)
  const cats = page.getByRole('navigation', { name: 'Catégories' })
  await cats.getByRole('link', { name: 'Conseils' }).click()
  await expect(page.locator('.acard')).toHaveCount(1)
  await expect(cats.locator('[aria-current="page"]')).toHaveText('Conseils')
  await cats.getByRole('link', { name: 'Tous' }).click()
  await expect(page.locator('.acard')).toHaveCount(SLUGS.length)
})

test('« Journal » au pied de page et au plan du site seulement avec un article publié', async ({ page, request }) => {
  const link = page.getByRole('navigation', { name: 'Pied de page' }).locator('a[href="/articles"]')
  const sitemap = async () => (await request.get(`${SITE}/sitemap.xml`)).text()
  await page.goto(SITE)
  await expect(link).toHaveCount(1)
  expect(await sitemap()).toContain('/articles/du-cms')

  published = []
  await page.goto(SITE)
  await expect(link).toHaveCount(0)
  expect(await sitemap()).not.toContain('/articles')
  await page.goto(`${SITE}/articles`)
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex')
  published = SLUGS
})

test('sans API, la version construite ne montre aucun article de démonstration', async ({ page, request }) => {
  expect((await request.get('/articles/bloom-maison-sans-postprocessing', { headers: { accept: 'text/html' } })).status()).toBe(404)
  await page.goto('/articles')
  await expect(page.locator('.acard')).toHaveCount(0)
  await expect(page.getByText('Aucun article publié pour le moment.')).toBeVisible()
})
