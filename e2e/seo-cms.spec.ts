import { test, expect } from '@playwright/test'
import { spawn, type ChildProcess } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { createServer, type Server } from 'node:http'

// Ce que seule une API permet de voir : second serveur Nuxt (le build du webServer) devant une fausse API.
const base = JSON.parse(readFileSync('shared/home-content.json', 'utf8'))
const [first, ...rest] = base.projets.items
const { detail, ...plain } = first
const content = { ...base, projets: { ...base.projets, items: [{ ...plain, href: '/parcours' }, ...rest] }, site: { url: 'https://exemple.fr' } }
let home: unknown = content
let homeCalls = 0
let api: Server
const servers: ChildProcess[] = []

async function start(port: number, env: Record<string, string>) {
  servers.push(spawn('node', ['.output/server/index.mjs'], { env: { ...process.env, PORT: String(port), ...env }, stdio: 'ignore' }))
  await expect.poll(() => fetch(`http://localhost:${port}/robots.txt`).then(r => r.ok, () => false)).toBe(true)
}

test.describe.configure({ mode: 'serial' })
test.beforeAll(async () => {
  api = createServer((req, res) => {
    if (req.url === '/api/v1/home') homeCalls++
    res.writeHead(200, { 'content-type': 'application/json', 'access-control-allow-origin': '*' })
    res.end(JSON.stringify(req.url === '/api/v1/home' ? home : [{ slug: 'un-article' }]))
  })
  await new Promise<void>(done => api.listen(3212, done))
  const env = { NUXT_API_INTERNAL_BASE: 'http://localhost:3212', NUXT_PUBLIC_API_BASE: 'http://localhost:3212' }
  await start(3213, { ...env, NUXT_PUBLIC_CMS_ENABLED: 'true' })
  await start(3214, { ...env, NUXT_PUBLIC_CMS_ENABLED: 'false' })
})
test.afterAll(async () => {
  servers.forEach(s => s.kill())
  await new Promise(done => api.close(done))
})

test('l’adresse saisie sert partout ; un contenu rejeté par les pages l’est aussi par robots et plan du site', async ({ request }) => {
  const read = async (path: string) => (await request.get(`http://localhost:3213${path}`)).text()
  home = content
  expect(await read('/')).toContain('<link rel="canonical" href="https://exemple.fr/">')
  expect(await read('/sitemap.xml')).toContain('<loc>https://exemple.fr/</loc>')
  home = { site: content.site }
  for (const path of ['/', '/sitemap.xml', '/robots.txt']) expect(await read(path), path).not.toContain('exemple.fr')
  home = content
})

test('la home n’est demandée qu’une fois par page : en panne, les délais ne s’additionnent pas', async ({ request }) => {
  for (const path of ['/', '/parcours', '/contact', '/coulisses', '/services', '/services/application-web', '/projets/epure']) {
    homeCalls = 0
    expect((await request.get(`http://localhost:3213${path}`)).status(), path).toBe(200)
    expect(homeCalls, path).toBe(1)
  }
})

test('les articles de l’API sont listés même quand la home vient du site', async ({ request }) => {
  expect(await (await request.get('http://localhost:3214/sitemap.xml')).text()).toContain('/articles/un-article</loc>')
})

test('une carte sans fiche ouverte par son lien compte comme ouverture de projet', async ({ page }) => {
  home = content
  await page.addInitScript(() => {
    ;(window as any).umami = { track: (n: string) => sessionStorage.setItem('suivi', n) }
  })
  await page.goto('http://localhost:3213/')
  await expect(page.locator('.content')).toHaveAttribute('style', /--footer-h/)
  await page.locator('#projets a.card').first().evaluate((a: HTMLAnchorElement) => a.click())
  await page.waitForURL('**/parcours')
  expect(await page.evaluate(() => sessionStorage.getItem('suivi'))).toBe('projet')
})
