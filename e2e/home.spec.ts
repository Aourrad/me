import { test, expect, type Browser, type Page } from '@playwright/test'

const plain = (s: string) => s.replace(/&nbsp;|\u00a0/g, ' ')

// `.nav a.active` existe dès le HTML SSR : il ne prouve pas que le JS est monté.
// `--footer-h` n'est posé que par onMounted (listeners clavier et scroll-spy compris).
const mounted = (page: Page) => expect(page.locator('.content')).toHaveAttribute('style', /--footer-h/)

test('le texte des sections est rendu (SSR / SEO)', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('#methode')).toContainText('MÉTHODE')
  await expect(page.locator('#projets')).toContainText('RÉALISATIONS')
})

test('scroll-spy : l’item actif change au scroll', async ({ browser }) => {
  // Contexte reduced-motion → scroll natif déterministe (pas de Lenis à attendre).
  const ctx = await browser.newContext({ reducedMotion: 'reduce' })
  const page = await ctx.newPage()
  await page.goto('/')
  const studio = page.locator('.nav a', { hasText: 'Accueil' })
  await mounted(page)
  await expect(studio).toHaveClass(/active/) // actif en haut de page
  // Une section précise, pas le bas de page : là, seul le footer est à l'écran.
  await page.locator('#about').evaluate(el => el.scrollIntoView())
  await expect(page.locator('.nav a', { hasText: 'À propos' })).toHaveClass(/active/) // le spy a suivi
  await ctx.close()
})

test('reduced-motion : la navigation clavier fait défiler (scroll natif, A5)', async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: 'reduce' })
  const page = await ctx.newPage()
  await page.goto('/')
  await mounted(page)
  const before = await page.evaluate(() => window.scrollY)
  await page.keyboard.press('ArrowDown')
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(before)
  await ctx.close()
})

test('home CMS : contenu embarqué sans backend, structure et provenance dans le HTML', async ({ request }) => {
  // Rendu SSR brut (sans JS) : le texte doit être dans le DOM (constitution I).
  const html = await (await request.get('/')).text()
  expect(html).toContain('data-source="static"')
  const ids = [...html.matchAll(/<section[^>]*\sid="(hero|about|projets|methode|ia|stack)"/g)].map(m => m[1])
  expect(ids).toEqual(['hero', 'about', 'projets', 'methode', 'ia', 'stack'])
  expect(html).toContain('CADRAGE') // HUD Méthode dérivé de steps[i].b
})

test('coulisses : colophon, provenance et code source, liés depuis le pied de page', async ({ page, request }) => {
  const html = plain(await (await request.get('/coulisses')).text())
  expect(html.match(/<h1[\s>]/g)).toHaveLength(1)
  for (const text of ['Sous le capot', 'En 2020, j’ai présenté mon CV', 'Contenu embarqué', 'href="https://github.com/Aourrad/me"']) expect(html, text).toContain(text)
  await page.goto('/')
  await mounted(page)
  await page.locator('.ftr-base a[href="/coulisses"]').evaluate((a: HTMLAnchorElement) => a.click())
  await expect(page.locator('h1')).toHaveText('Sous le capot')
})

for (const [label, width, menu] of [['ordinateur', 1280, '.nav'], ['mobile', 390, '.nav-sheet']] as const) {
  test(`menu (${label}) : Stack mène à sa section, Contact au pied de page`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 })
    await page.goto('/')
    await mounted(page)
    await expect(page.locator('.rail a')).toHaveCount(6)
    const links = page.locator(`${menu} a`)
    await expect(links).toHaveText(['Accueil', 'À propos', 'Réalisations', 'Méthode', 'IA', 'Stack', 'Contact'])
    const go = async (name: string) => {
      if (label === 'mobile') await page.locator('.nav-toggle').click()
      await links.filter({ hasText: name }).click()
    }
    await go('Stack')
    await expect.poll(() => page.locator('#stack').evaluate(el => Math.abs(el.getBoundingClientRect().top)), { timeout: 10000 }).toBeLessThan(3)
    await go('Contact')
    // Réellement visible : le contenu peut recouvrir le pied de page.
    await expect.poll(() => page.locator('.ftr-mail').evaluate((el) => {
      const r = el.getBoundingClientRect()
      return !!document.elementFromPoint(r.left + 5, r.top + r.height / 2)?.closest('.ftr-mail')
    }), { timeout: 10000 }).toBe(true)
    await expect(page).toHaveURL(/:\d+\/(#contact)?$/)
  })
}

for (const width of [761, 860, 1024]) {
  test(`menu à ${width} px : une ligne, sans toucher la bascule de thème`, async ({ page }) => {
    await page.setViewportSize({ width, height: 768 })
    await page.goto('/')
    await mounted(page)
    const box = await page.evaluate(() => {
      const nav = document.querySelector('.nav')!
      const n = nav.getBoundingClientRect()
      return { left: n.left, gap: document.querySelector('.theme-toggle')!.getBoundingClientRect().left - n.right, tops: new Set([...nav.children].map(a => Math.round(a.getBoundingClientRect().top))).size }
    })
    expect(box.left).toBeGreaterThanOrEqual(8)
    expect(box.gap).toBeGreaterThanOrEqual(8)
    expect(box.tops).toBe(1)
  })
}

for (const [width, height] of [[360, 640], [375, 720], [390, 844], [768, 1024], [1024, 768], [1280, 720], [1440, 900], [1920, 1080]] as const) {
  test(`premier écran à ${width}x${height} : accroche et bouton visibles sans défiler`, async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: 'reduce', viewport: { width, height } })
    const page = await ctx.newPage()
    await page.goto('/')
    await mounted(page)
    for (const sel of ['h1', '#hero .tagline', '#hero .lead', '.hero-actions > .cta']) await expect(page.locator(sel), sel).toBeInViewport({ ratio: 1 })
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    await ctx.close()
  })
}

// Ouvre la page montée, avec une invitation de 400 caractères (la borne du contrat) si demandé.
async function openHome(browser: Browser, viewport: { width: number, height: number }, longAsk = true) {
  const ctx = await browser.newContext({ reducedMotion: 'reduce', viewport })
  const page = await ctx.newPage()
  await page.goto('/')
  await mounted(page)
  if (longAsk) {
    await page.locator('.ftr-tag').evaluate(el => { el.textContent = 'Invitation '.repeat(40).slice(0, 400) })
    // La page a remesuré le footer agrandi.
    await expect.poll(() => page.evaluate(() => {
      const h = document.querySelector<HTMLElement>('.ftr')!.offsetHeight
      return document.querySelector('.content')!.getAttribute('style')!.includes(`--footer-h: ${h}px`)
    })).toBe(true)
  }
  return { ctx, page }
}

// En entier à l'écran et non recouvert.
const visible = (n: Element) => {
  const r = n.getBoundingClientRect()
  return r.top >= 0 && r.bottom <= innerHeight
    && n.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2))
}

for (const viewport of [{ width: 390, height: 844 }, { width: 360, height: 640 }]) {
  test(`footer entièrement atteignable à ${viewport.width}x${viewport.height} (invitation de 400 caractères)`, async ({ browser }) => {
    const { ctx, page } = await openHome(browser, viewport)
    for (const sel of ['.ftr-word', '.ftr-mail', '.ftr-ask', '.ftr-tag', '.ftr-go', '.ftr-base']) {
      // Atteignable = au moins une position de scroll le montre en entier.
      const reached = await page.evaluate(([sel, visible]) => {
        const n = document.querySelector(sel)!
        const ok = new Function(`return (${visible})`)() as (n: Element) => boolean
        for (let y = document.documentElement.scrollHeight - innerHeight; y >= 0; y -= 40) {
          scrollTo({ top: y, behavior: 'instant' })
          if (ok(n)) return true
        }
        return false
      }, [sel, visible.toString()] as const)
      expect(reached, sel).toBe(true)
    }
    await ctx.close()
  })

  test(`« Me contacter » montre le nom et l'e-mail à ${viewport.width}x${viewport.height}`, async ({ browser }) => {
    const { ctx, page } = await openHome(browser, viewport)
    await page.locator('.to-contact a').click()
    for (const sel of ['.ftr-word', '.ftr-mail']) {
      await expect.poll(() => page.locator(sel).evaluate(visible), { message: sel }).toBe(true)
    }
    await ctx.close()
  })
}

test('footer plus haut que l’écran : révélé sous le contenu, puis le reste défile (1280x720)', async ({ browser }) => {
  const { ctx, page } = await openHome(browser, { width: 1280, height: 720 })
  const ftr = () => page.locator('.ftr').evaluate((el) => {
    const r = el.getBoundingClientRect()
    return { top: Math.round(r.top) + 0, bottom: Math.round(r.bottom), height: r.height }
  })
  expect((await ftr()).height).toBeGreaterThan(720)
  // Mi-révélation : le contenu couvre la moitié haute, le footer est déjà épinglé en haut.
  await page.evaluate(() => {
    const c = document.querySelector('.content')!
    scrollTo({ top: scrollY + c.getBoundingClientRect().bottom - innerHeight / 2, behavior: 'instant' })
  })
  expect((await ftr()).top).toBe(0)
  await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }))
  expect((await ftr()).bottom).toBe(720)
  await ctx.close()
})

/* ---- 003 : textes plus longs (T003) ---- */
const LONG = {
  title: 'Comment je passe du besoin à la mise en service.',
  steps: [
    'Je pars d’un geste concret. Qui ouvre le portail ? À quelle information doit-il accéder ? Qu’est-ce qui le bloque aujourd’hui ?',
    'Je dessine le chemin d’une requête, du navigateur aux données. Je précise où vérifier les droits et ce qui se passe si un service tombe.',
    'J’automatise les vérifications et le déploiement. Je prépare aussi les moyens de détecter un incident et de revenir en arrière.',
  ],
  stack: 'Interfaces de portails clients et rendu serveur de ce portfolio.',
}

async function openLong(browser: Browser, width: number, height: number) {
  const { ctx, page } = await openHome(browser, { width, height }, false)
  await page.evaluate((long) => {
    document.querySelector('#methode .plan-title')!.textContent = long.title
    document.querySelectorAll('#methode .steps p').forEach((p, i) => { p.textContent = long.steps[i]! })
    document.querySelectorAll('#stack .trust-d').forEach((d) => { d.textContent = long.stack })
  }, LONG)
  return { ctx, page }
}

for (const [width, height] of [[360, 640], [390, 844], [1024, 768], [1280, 720], [1440, 900]] as const) {
  test(`textes longs à ${width}x${height} : Méthode tient dans l’écran, schéma visible`, async ({ browser }) => {
    const { ctx, page } = await openLong(browser, width, height)
    const box = (sel: string) => page.locator(sel).evaluate((el) => {
      const r = el.getBoundingClientRect()
      return { left: r.left, right: r.right, width: r.width }
    })
    for (const sel of ['.plan-title', '.plan-copy', '.plan-visual']) {
      const r = await box(`#methode ${sel}`)
      expect(r.left, sel).toBeGreaterThanOrEqual(0)
      expect(r.right, sel).toBeLessThanOrEqual(width)
    }
    expect((await box('#methode .plan-visual')).width).toBeGreaterThanOrEqual(Math.min(280, width * 0.4))
    await ctx.close()
  })
}

test('textes longs à 1280x720 : le surtitre de Méthode reste sous le menu', async ({ browser }) => {
  const { ctx, page } = await openLong(browser, 1280, 720)
  await page.locator('.nav a', { hasText: 'Méthode' }).click()
  await expect.poll(() => page.locator('#methode .kicker').evaluate(el => el.getBoundingClientRect().top)).toBeGreaterThanOrEqual(100)
  await ctx.close()
})

test('textes longs à 360x640 : aucune description de la Stack n’est coupée', async ({ browser }) => {
  const { ctx, page } = await openLong(browser, 360, 640)
  const items = page.locator('#stack .trust-i')
  for (let i = 0; i < await items.count(); i++) {
    await items.nth(i).locator('button').focus()
    await expect.poll(() => items.nth(i).evaluate((el) => {
      const d = el.querySelector('.trust-d')!.getBoundingClientRect()
      const panel = el.closest('.sec-inner')!.getBoundingClientRect()
      return d.left >= panel.left && d.right <= panel.right && d.bottom <= panel.bottom
    }), { message: `description ${i}` }).toBe(true)
  }
  await ctx.close()
})

/* ---- 003 : identité (T006) ---- */
test('identité : textes, métadonnées et actions du hero dans le HTML serveur', async ({ request }) => {
  const html = plain(await (await request.get('/')).text())
  for (const text of [
    'Donnons vie à votre projet numérique.',
    'Vous êtes un particulier, un indépendant, ou vous portez un projet personnel ?',
    'Un site pour être visible · Une application pour gagner du temps · Un hébergement à votre nom',
    'Comprendre votre besoin avant de choisir la technologie.',
    'Des problèmes concrets, et ce que j’ai fait.',
    'De votre besoin à la mise en service.',
    'Et si l’intelligence artificielle vous faisait gagner du temps ?',
    'Les outils, et ce qu’ils apportent à votre projet.',
    'Une idée en tête ?',
    'Chaque projet commence par une conversation.',
    '<title>Sites et applications sur mesure — Amirouche Ourrad</title>',
    'content="Particulier, indépendant ou porteur d’un projet personnel :',
    '"addressRegion":"Île-de-France"',
    'https://www.linkedin.com/in/amirouche-ourrad/',
  ]) expect(html, text).toContain(text)
  expect(html).not.toContain('Architecte logiciel')
  expect(html).not.toContain('addressLocality')
  expect(html).not.toMatch(/\bParis\b/)
  // Seule étude publiée : les cartes en brouillon ne sont pas des liens.
  expect([...html.matchAll(/href="\/projets\/([^"]*)/g)].map(m => m[1])).toEqual(['epure'])
  const hero = html.match(/<section[^>]*id="hero"[\s\S]*?<\/section>/)![0]
  expect(hero).toMatch(/class="hero-actions"[^>]*>\s*(<!--[^>]*-->)?\s*<a (?=[^>]*href="\/contact")(?=[^>]*class="cta")[^>]*>\s*(<!--[^>]*-->)?\s*Parlons de votre projet/)
})

/* ---- 003 : parcours (T016) ---- */
test('parcours : tout le contenu dans le HTML serveur, métadonnées propres', async ({ request }) => {
  const res = await request.get('/parcours')
  expect(res.status()).toBe(200)
  const html = plain(await res.text())
  expect(html.match(/<h1[\s>]/g)).toHaveLength(1)
  expect(html).toMatch(/<ol[^>]*role="list"/) // VoiceOver perd la liste sans puces
  expect(html.match(/<ol[\s\S]*?<\/ol>/)![0].match(/<li[\s>]/g)).toHaveLength(5)
  for (const text of [
    '<title>Parcours — Amirouche Ourrad</title>', 'content="Du management d\'équipe',
    'Du terrain au développement logiciel', 'Foliateam', 'Visual World', 'Zen Value',
    'Freelance', 'Caves Saint Gilles', 'CIFAP', 'IFOCOP', 'Français et anglais professionnels.',
  ]) expect(html, text).toContain(text)
  expect(html).not.toContain('Deux périodes regroupées')
  expect(html).not.toMatch(/Architecte|AI Engineer|CECRL|\b[ABC][12]\b(?=[ .,])/)
})

test('parcours : atteint au clavier depuis À propos, retour à la position quittée', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('/')
  await mounted(page)
  const link = page.locator('#about a[href="/parcours"]')
  await link.focus()
  await page.waitForTimeout(1200) // le focus fait défiler jusqu'au lien
  const before = await page.evaluate(() => Math.round(scrollY))
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/parcours$/)
  await expect(page.locator('h1')).toBeVisible()
  await expect(page.getByRole('link', { name: '← Accueil' })).toHaveAttribute('href', '/')
  await page.waitForTimeout(800)
  await page.goBack()
  await mounted(page)
  await expect.poll(() => page.evaluate(() => Math.round(scrollY)), { timeout: 5000 }).toBe(before)
  expect(errors).toEqual([])
})

for (const [width, height] of [[360, 640], [390, 844], [1440, 900]] as const) {
  test(`parcours à ${width}x${height} : aucun débordement horizontal`, async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width, height } })
    const page = await ctx.newPage()
    await page.goto('/parcours')
    await expect(page.locator('h1')).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    await ctx.close()
  })
}

test('menu « Méthode » : arrive au début de la section, étape 01', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('.content')).toHaveAttribute('style', /--footer-h/)
  await page.locator('.nav a[href="#methode"]').click()
  await expect.poll(() => page.locator('#methode').evaluate(el => Math.round(el.getBoundingClientRect().top)), { timeout: 20000 }).toBe(0)
  await expect(page.locator('#methode .steps li').first()).toHaveClass(/on/)
  await expect(page.locator('.gl-layer')).toHaveAttribute('data-story', '0.750')
})

test('à propos : quatre domaines de compétences, rendus au serveur, sans débordement', async ({ browser, request }) => {
  const html = await (await request.get('/')).text()
  for (const k of ['Interfaces et API', 'Identité et accès', 'Déploiement', 'Assistants documentaires']) expect(html).toContain(k)
  for (const [width, height] of [[360, 640], [1440, 900]] as const) {
    const page = await browser.newPage({ viewport: { width, height } })
    await page.goto('/')
    await expect(page.locator('#about .skills > li')).toHaveCount(4)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    await page.close()
  }
})
