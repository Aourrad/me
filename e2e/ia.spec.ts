import { test, expect } from '@playwright/test'
import { spawn, type ChildProcess } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { createServer, type Server } from 'node:http'

const shipped = JSON.parse(readFileSync('shared/home-content.json', 'utf8'))
const PAGE = '/intelligence-artificielle'
const dom = (body: string) => body.replace(/<(script|style)[\s\S]*?<\/\1>/g, '')

test('page IA : tout le texte au serveur, un H1, titres sans saut, données structurées', async ({ request }) => {
  const body = await (await request.get(PAGE)).text()
  const html = dom(body)
  const { ia, iaPage } = shipped
  const texts = [iaPage.title, iaPage.lead, ia.hub.h, ia.hub.p, ...ia.nodes.flatMap((n: any) => [n.h, n.p, n.example, n.benefit]),
    ...[...iaPage.notions, ...iaPage.rules].flatMap((n: any) => [n.k, n.d]), 'Charte d’utilisation, chapitre « Validation »']
  for (const text of texts) expect(html, text).toContain(text)
  expect(html.match(/<h1[\s>]/g)).toHaveLength(1)
  const levels = [...html.matchAll(/<h([1-6])[\s>]/g)].map(m => Number(m[1]))
  levels.slice(1).forEach((h, i) => expect(h - levels[i]!).toBeLessThanOrEqual(1))
  expect(html).not.toMatch(/\d\s?(ms|€|%)/)
  expect([...body.matchAll(/<script type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)].map(m => JSON.parse(m[1]!)['@type']).sort()).toEqual(['BreadcrumbList', 'Service'])
})

test('de l’univers choisi au clavier à sa place sur la page ; le contact porte la prestation', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await expect(page.locator('.content')).toHaveAttribute('style', /--footer-h/)
  await page.locator('#ia .orc-node', { hasText: 'Automatiser' }).focus()
  await page.keyboard.press('Enter')
  const card = page.locator('#ia .orc-card.on')
  await expect(card.locator('h3')).toHaveText('Automatiser')
  await expect(card.getByRole('link', { name: 'En parler' })).toHaveAttribute('href', '/contact?type=intelligence-artificielle')
  await card.getByRole('link', { name: 'En savoir plus' }).press('Enter')
  await page.waitForURL(`**${PAGE}#univers-4`)
  const target = page.locator('#univers-4')
  await expect(target.locator('h3')).toHaveText('Automatiser')
  await expect(target).toBeInViewport()
  await expect.poll(() => target.evaluate(el => el.getBoundingClientRect().top)).toBeLessThan(200)
  expect(await target.evaluate(el => el.getBoundingClientRect().top)).toBeGreaterThan(60) // pas sous la barre
})

test.describe('contenu enregistré avant ce lot', () => {
  let api: Server, server: ChildProcess
  test.beforeAll(async () => {
    const { iaPage, ...old } = shipped
    old.ia = { ...old.ia, nodes: old.ia.nodes.slice(0, 5).map(({ example, benefit, ...n }: any) => ({ ...n, h: `Ancien ${n.h}`, tags: ['LLM'] })) }
    api = createServer((req, res) => {
      res.writeHead(req.url === '/api/v1/home' ? 200 : 500, { 'content-type': 'application/json' })
      res.end(JSON.stringify(req.url === '/api/v1/home' ? old : {}))
    })
    await new Promise<void>(done => api.listen(3221, done))
    server = spawn('node', ['.output/server/index.mjs'], { env: { ...process.env, PORT: '3222', NUXT_API_INTERNAL_BASE: 'http://localhost:3221', NUXT_PUBLIC_CMS_ENABLED: 'true' }, stdio: 'ignore' })
    await expect.poll(() => fetch('http://localhost:3222/robots.txt').then(r => r.ok, () => false)).toBe(true)
  })
  test.afterAll(async () => {
    server.kill()
    await new Promise(done => api.close(done))
  })

  test('il s’affiche sans étiquette vide, et la page garde ses textes par défaut', async ({ request }) => {
    const read = async (path: string) => dom(await (await request.get(`http://localhost:3222${path}`)).text())
    const home = await read('/')
    expect(home).toContain('Ancien Comprendre')
    expect(home).not.toMatch(/<dt[^>]*>(Exemple|Intérêt)/)
    const page = await read(PAGE)
    expect(page).toContain('Ancien Comprendre')
    expect(page).toContain(shipped.iaPage.lead)
    expect(page).not.toContain('Intérêt :')
  })
})
