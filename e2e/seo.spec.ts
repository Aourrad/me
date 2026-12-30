import { test, expect } from '@playwright/test'

// Sans CMS, aucune adresse n'est saisie : celle de la requête fait foi.
test('canonique, og:url et données structurées suivent l’adresse de la requête', async ({ request, baseURL }) => {
  const origin = new URL(baseURL!).origin
  for (const path of ['/', '/parcours']) {
    const html = await (await request.get(path)).text()
    expect(html).toContain(`<link rel="canonical" href="${origin}${path}">`)
    expect(html).toContain(`<meta property="og:url" content="${origin}${path}">`)
    expect(html).not.toContain('google-site-verification')
  }
  expect(await (await request.get('/')).text()).toContain('"@type":"ProfilePage"')
  expect(await (await request.get('/parcours')).text()).toContain('"@type":"BreadcrumbList"')
})

test('une barre finale ne crée pas une seconde canonique', async ({ request, baseURL }) => {
  const html = await (await request.get('/parcours/')).text()
  expect(html).toContain(`<link rel="canonical" href="${new URL(baseURL!).origin}/parcours">`)
})

test('robots et plan du site', async ({ request, baseURL }) => {
  const origin = new URL(baseURL!).origin
  const robots = await (await request.get('/robots.txt')).text()
  expect(robots).toContain('Disallow: /admin')
  expect(robots).toContain(`Sitemap: ${origin}/sitemap.xml`)
  const res = await request.get('/sitemap.xml')
  expect(res.headers()['content-type']).toContain('application/xml')
  const xml = await res.text()
  expect(xml).toContain(`<loc>${origin}/</loc>`)
  expect(xml).toContain(`<loc>${origin}/parcours</loc>`)
  expect(xml).toContain(`<loc>${origin}/contact</loc>`)
  expect(xml).toContain(`<loc>${origin}/coulisses</loc>`)
  expect(xml).toContain(`<loc>${origin}/intelligence-artificielle</loc>`)
  expect(xml.match(/\/services\/[a-z-]+<\/loc>/g)).toHaveLength(5)
  expect(xml).not.toContain('/articles/')
})

test('le moteur 3D n’est pas dans le chargement initial, puis s’affiche', async ({ page, request }) => {
  const html = await (await request.get('/')).text()
  const initial = [...html.matchAll(/<(?:script[^>]+src|link rel="modulepreload"[^>]+href)="(\/_nuxt\/[^"]+\.js)"/g)].map(m => m[1]!)
  expect(initial.length).toBeGreaterThan(0)
  // `WebGLRenderer` ne figure que dans three et dans le moteur.
  for (const url of initial) expect(await (await request.get(url)).text(), url).not.toContain('THREE.WebGLRenderer')
  await page.goto('/')
  await expect(page.locator('.gl-layer canvas.gl')).toBeAttached()
})

test('un X-Forwarded-Host forgé ne change aucune adresse', async ({ request }) => {
  for (const path of ['/', '/parcours', '/contact', '/coulisses', '/services', '/services/application-web', '/intelligence-artificielle', '/sitemap.xml', '/robots.txt']) {
    const body = await (await request.get(path, { headers: { 'x-forwarded-host': 'pirate.example' } })).text()
    expect(body, path).not.toContain('pirate.example')
  }
})

test('polices servies par le site, aucune requête vers un tiers, cache long', async ({ page, request, baseURL }) => {
  const origin = new URL(baseURL!).origin
  const third: string[] = []
  page.on('request', (r) => { if (!r.url().startsWith(origin) && r.url().startsWith('http')) third.push(r.url()) })
  await page.goto('/')
  await page.waitForLoadState('networkidle')
  expect(third).toEqual([])
  expect(await page.evaluate(async () => { await document.fonts.ready; return ['16px "Space Grotesk"', '16px "Geist Mono"'].map(f => [...document.fonts].some(x => x.status === 'loaded' && f.includes(x.family.replace(/"/g, '')))) })).toEqual([true, true])
  const font = await request.get('/fonts/space-grotesk-v22-latin.woff2')
  expect(font.headers()['cache-control']).toContain('max-age=31536000')
})

test('mesure : aucun script sans configuration ; projet, vue rapide et contact sont comptés', async ({ page }) => {
  await page.addInitScript(() => {
    ;(window as any).__events = []
    ;(window as any).umami = { track: (n: string) => (window as any).__events.push(n) }
  })
  await page.goto('/')
  await expect(page.locator('.content')).toHaveAttribute('style', /--footer-h/)
  await expect(page.locator('script[src^="/stats/"]')).toHaveCount(0)
  await page.locator('#quick-open').click()
  await page.locator('dialog[open] .go').first().click()
  await expect.poll(() => page.evaluate(() => (window as any).__events)).toEqual(['vue-rapide', 'projet'])
  await page.keyboard.press('Escape')
  await page.locator('.ftr-mail').evaluate((a: HTMLAnchorElement) => { a.addEventListener('click', e => e.preventDefault()); a.click() })
  expect(await page.evaluate(() => (window as any).__events)).toContain('contact')
})

test('accueil : un seul H1, le nom, et aucun niveau de titre sauté', async ({ request }) => {
  const html = await (await request.get('/')).text()
  const headings = [...html.matchAll(/<h([1-6])[\s>]/g)].map(m => Number(m[1]))
  expect(headings.filter(h => h === 1)).toHaveLength(1)
  expect(headings[0]).toBe(1)
  expect(html).toMatch(/<h1 class="title"[^>]*>Amirouche Ourrad\.<\/h1>/)
  headings.slice(1).forEach((h, i) => expect(h - headings[i]!, `titre n°${i + 2} (h${h})`).toBeLessThanOrEqual(1))
})
