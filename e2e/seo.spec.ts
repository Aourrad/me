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
  expect(xml).not.toContain('/articles/')
})
