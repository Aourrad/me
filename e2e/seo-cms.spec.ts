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
const LISTS: Record<string, unknown> = {
  '/api/v1/services': JSON.parse(readFileSync('shared/services.json', 'utf8')),
  '/api/v1/case-studies': JSON.parse(readFileSync('shared/case-studies.json', 'utf8')),
  '/api/v1/articles': [{ slug: 'un-article' }],
}
let calls: string[] = []
let delay = 0 // Infinity : l'API accepte la connexion et ne répond jamais
let api: Server
const servers: ChildProcess[] = []

async function start(port: number, env: Record<string, string>) {
  servers.push(spawn('node', ['.output/server/index.mjs'], { env: { ...process.env, PORT: String(port), ...env }, stdio: 'ignore' }))
  await expect.poll(() => fetch(`http://localhost:${port}/robots.txt`).then(r => r.ok, () => false)).toBe(true)
}

test.describe.configure({ mode: 'serial' })
test.beforeAll(async () => {
  api = createServer((req, res) => {
    calls.push(req.url!)
    if (delay === Infinity) return
    setTimeout(() => {
      res.writeHead(200, { 'content-type': 'application/json', 'access-control-allow-origin': '*' })
      res.end(JSON.stringify(req.url === '/api/v1/home' ? home : LISTS[req.url!]))
    }, delay)
  })
  await new Promise<void>(done => api.listen(3212, done))
  const env = { NUXT_API_INTERNAL_BASE: 'http://localhost:3212', NUXT_PUBLIC_API_BASE: 'http://localhost:3212' }
  await start(3213, { ...env, NUXT_PUBLIC_CMS_ENABLED: 'true' })
  await start(3214, { ...env, NUXT_PUBLIC_CMS_ENABLED: 'false' })
})
test.afterAll(async () => {
  servers.forEach(s => s.kill())
  api.closeAllConnections()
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

test('articles illisibles : plan du site en 503, jamais d’adresse inventée ; liste vide acceptée', async ({ request }) => {
  const articles = LISTS['/api/v1/articles']
  try {
    for (const [list, status] of [[[{}], 503], [[null], 503], [[{ slug: '' }], 503], [{}, 503], [[], 200]] as const) {
      LISTS['/api/v1/articles'] = list
      const res = await request.get('http://localhost:3213/sitemap.xml')
      expect(res.status(), JSON.stringify(list)).toBe(status)
      expect(await res.text()).not.toContain('/articles')
    }
  }
  finally { LISTS['/api/v1/articles'] = articles }
})

test('la home n’est demandée qu’une fois par page', async ({ request }) => {
  for (const path of ['/', '/parcours', '/contact', '/coulisses', '/services', '/services/application-web', '/projets/epure']) {
    calls = []
    expect((await request.get(`http://localhost:3213${path}`)).status(), path).toBe(200)
    expect(calls.filter(u => u === '/api/v1/home'), path).toHaveLength(1)
  }
})

test('API bloquée : une seule attente de 1,5 s, un appel par ressource ; lente mais correcte : servie ; puis retour à la normale', async ({ request }) => {
  const url = 'http://localhost:3213/'
  const resources = ['/api/v1/articles', '/api/v1/case-studies', '/api/v1/home', '/api/v1/services']
  const load = async (ms: number) => {
    delay = ms
    calls = []
    const t0 = performance.now()
    const res = await request.get(url)
    expect(res.status()).toBe(200)
    return { ms: performance.now() - t0, body: await res.text() }
  }
  try {
    const blocked = await load(Infinity)
    expect(blocked.ms).toBeGreaterThan(1400)
    expect(blocked.ms).toBeLessThan(2300) // 3 s et plus quand les attentes se suivent
    expect([...calls].sort()).toEqual(resources)
    expect(blocked.body).not.toContain('/services/application-web')

    const slow = await load(900)
    expect(slow.ms).toBeLessThan(1700)
    expect([...calls].sort()).toEqual(resources)
    expect(slow.body).toContain('/services/application-web')

    expect((await load(0)).body).toContain('https://exemple.fr/')
  }
  finally { delay = 0 }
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
