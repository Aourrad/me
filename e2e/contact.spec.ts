import { test, expect, type Page } from '@playwright/test'
import { spawn, type ChildProcess } from 'node:child_process'
import { createServer, type Server } from 'node:http'

// Même montage que journal.spec.ts : configuration de production, fausse API, edge joué par page.route.
const API = 'http://localhost:3217'
const SITE = 'http://localhost:3218'
const LEGAL = { name: 'Nom Éditeur', status: 'Micro-entreprise', siret: '000 000 000 00000', address: '1 rue Test', phone: '01 00 00 00 00', vat: null, hostName: 'Hébergeur Test', hostAddress: '2 rue Test', hostPhone: '02 00 00 00 00' }
const FORM = {
  protection: null as string | null, open: true, retentionMonths: 12, legal: LEGAL as typeof LEGAL | null,
  limits: { name: 120, email: 254, phone: 30, company: 160, description: 5000, objectives: 2000, desired_features: 3000, existing_url: 500, desired_deadline: 120, availability: 200 },
  types: [{ slug: 'creation-site-internet', label: 'Site internet' }, { slug: 'application-web', label: 'Application web' }],
  stages: [{ slug: 'idee', label: 'Une idée' }, { slug: 'a-definir', label: 'Je ne sais pas encore' }],
  budgets: [] as { slug: string, label: string }[],
}
let form: unknown = FORM
let reply: { status: number, body: unknown, delay?: number }
let received: Record<string, any>[] = []
let api: Server
let server: ChildProcess
let unkeyed: ChildProcess // sans clé publique Turnstile
const UNKEYED = 'http://localhost:3228'

test.describe.configure({ mode: 'serial' })
test.beforeAll(async () => {
  api = createServer((req, res) => {
    const json = (status: number, body: unknown) => {
      res.writeHead(status, { 'content-type': 'application/json' })
      res.end(JSON.stringify(body))
    }
    if (req.url === '/api/v1/project-requests/form') return form ? json(200, form) : json(500, {})
    if (req.url === '/api/v1/project-requests' && req.method === 'POST') {
      let raw = ''
      req.on('data', (c) => { raw += c })
      req.on('end', () => { received.push(JSON.parse(raw)); setTimeout(() => json(reply.status, reply.body), reply.delay ?? 0) })
      return
    }
    json(404, {})
  })
  await new Promise<void>(done => api.listen(3217, done))
  const start = (port: string, env = {}) => spawn('node', ['.output/server/index.mjs'], {
    env: { ...process.env, PORT: port, NUXT_API_INTERNAL_BASE: API, NUXT_PUBLIC_API_BASE: '', NUXT_PUBLIC_CMS_ENABLED: 'true', ...env },
    stdio: 'ignore',
  })
  server = start('3218', { NUXT_PUBLIC_TURNSTILE_SITE_KEY: '1x00000000000000000000AA' })
  unkeyed = start('3228')
  for (const url of [SITE, UNKEYED]) await expect.poll(() => fetch(`${url}/robots.txt`).then(r => r.ok, () => false)).toBe(true)
})
test.afterAll(async () => {
  server.kill()
  unkeyed.kill()
  api.closeAllConnections()
  await new Promise(done => api.close(done))
})
test.beforeEach(async ({ page }) => {
  form = FORM
  reply = { status: 201, body: { reference: 'P-ABCD2345' } }
  received = []
  await page.route(`${SITE}/api/v1/**`, async route =>
    route.fulfill({ response: await route.fetch({ url: route.request().url().replace(SITE, API) }) }))
  await page.addInitScript(() => {
    ;(window as any).__events = []
    ;(window as any).umami = { track: (n: string, d?: unknown) => (window as any).__events.push([n, d]) }
  })
})

const heading = (page: Page) => page.locator('[data-title]')
const go = async (page: Page, name: string, title: string) => {
  await page.waitForTimeout(450) // garde contre le double clic
  await page.getByRole('button', { name }).click()
  await expect(heading(page)).toHaveText(title)
}
async function open(page: Page, query = '') {
  await page.goto(`${SITE}/contact${query}`)
  await expect(page.locator('fieldset.all')).toBeEnabled()
}
async function fillToRecap(page: Page) {
  await page.getByLabel('Application web').check()
  await page.getByLabel('Une idée', { exact: true }).check()
  await page.getByLabel('Décrivez votre projet').fill('Suivre les commandes de mon atelier.')
  await go(page, 'Continuer', 'Votre besoin')
  await go(page, 'Continuer', 'Vos coordonnées')
  await page.getByLabel('Un particulier').check()
  await page.getByLabel('Votre nom').fill('Camille Test')
  await page.getByLabel('Votre e-mail').fill('camille@test.local')
  await go(page, 'Relire ma demande', 'Relire et envoyer')
}

test('saisie gardée d’une page à l’autre, en mémoire ; actualiser demande confirmation', async ({ page }) => {
  const asked: string[] = []
  page.on('dialog', (d) => { asked.push(d.type()); void d.accept() })
  await open(page)
  await fillToRecap(page)
  await page.getByRole('link', { name: '← Accueil' }).click()
  await page.locator('.hero-actions > .cta').click()
  await expect(heading(page)).toHaveText('Relire et envoyer')
  await expect(page.locator('.form')).toContainText('Suivre les commandes de mon atelier.')
  expect(await page.evaluate(() => JSON.stringify([{ ...sessionStorage }, { ...localStorage }, location.href]))).not.toContain('atelier')
  await page.reload()
  expect(asked).toEqual(['beforeunload'])
  await expect(page.locator('fieldset.all')).toBeEnabled()
  await expect(page.getByLabel('Décrivez votre projet')).toHaveValue('')
})

test('saisie commencée : quitter l’onglet depuis l’accueil demande aussi confirmation', async ({ page }) => {
  const asked: string[] = []
  page.on('dialog', (d) => { asked.push(d.type()); void d.accept() })
  await open(page)
  await page.getByLabel('Décrivez votre projet').fill('Suivre les commandes de mon atelier.')
  await page.getByRole('link', { name: '← Accueil' }).click()
  await expect(page.locator('#hero')).toBeVisible()
  await page.reload()
  expect(asked).toEqual(['beforeunload'])
})

test('après l’envoi : plus rien n’est gardé et aucune confirmation n’est demandée', async ({ page }) => {
  const asked: string[] = []
  page.on('dialog', (d) => { asked.push(d.type()); void d.accept() })
  await open(page)
  await fillToRecap(page)
  await go(page, 'Envoyer ma demande', 'Votre demande est enregistrée')
  await page.getByRole('link', { name: '← Accueil' }).click()
  await page.locator('.hero-actions > .cta').click()
  await expect(page.getByLabel('Décrivez votre projet')).toHaveValue('')
  await page.reload()
  expect(asked).toEqual([])
})

test('page quittée pendant l’envoi : la demande enregistrée n’est pas proposée à nouveau', async ({ page }) => {
  reply = { ...reply, delay: 1200 }
  await open(page)
  await fillToRecap(page)
  await page.waitForTimeout(450)
  await page.getByRole('button', { name: 'Envoyer ma demande' }).click()
  await page.getByRole('link', { name: '← Accueil' }).click()
  await expect(page.locator('#hero')).toBeVisible()
  await expect.poll(() => page.evaluate(() => (window as any).__events.map((e: unknown[]) => e[0]))).toContain('formulaire-envoye')
  await page.locator('.hero-actions > .cta').click()
  await expect(page.getByLabel('Décrivez votre projet')).toHaveValue('')
  expect(received).toHaveLength(1)
})

test('parcours complet : retour sans perte, récapitulatif modifiable, confirmation après enregistrement', async ({ page }) => {
  await open(page)
  await fillToRecap(page)
  await expect(page.locator('.part').first()).toContainText('Application web')
  await page.getByRole('button', { name: 'Modifier : Votre projet' }).click()
  await expect(page.getByLabel('Décrivez votre projet')).toHaveValue('Suivre les commandes de mon atelier.')
  await expect(page.getByLabel('Application web')).toBeChecked()
  await page.getByLabel('Décrivez votre projet').fill('Suivre les commandes et les stocks.')
  await go(page, 'Continuer', 'Votre besoin')
  await page.getByLabel('Adresse de votre site actuel').fill('exemple.fr')
  await go(page, 'Continuer', 'Vos coordonnées')
  await expect(page.getByLabel('Votre nom')).toHaveValue('Camille Test')
  await go(page, 'Relire ma demande', 'Relire et envoyer')
  await expect(page.locator('.form')).toContainText('Suivre les commandes et les stocks.')
  await expect(page.locator('.form')).toContainText('12 mois')

  await go(page, 'Envoyer ma demande', 'Votre demande est enregistrée')
  await expect(page.locator('[data-reference]')).toHaveText('P-ABCD2345')
  await expect(heading(page)).toBeFocused()
  expect(received).toHaveLength(1)
  expect(received[0]).toMatchObject({
    project_types: ['application-web'], project_stage: 'idee', description: 'Suivre les commandes et les stocks.',
    existing_url: 'https://exemple.fr', name: 'Camille Test', email: 'camille@test.local', customer_type: 'individual',
    preferred_contact: 'email', website: '', privacy_notice_version: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/),
    submission_id: expect.stringMatching(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/),
  })
  expect(received[0]).not.toHaveProperty('verification')
  expect(received[0]).not.toHaveProperty('phone')
  expect(page.url()).toBe(`${SITE}/contact`) // rien de saisi dans l'adresse
})

test('la mesure ne reçoit ni coordonnée ni texte saisi', async ({ page }) => {
  await open(page)
  await fillToRecap(page)
  await go(page, 'Envoyer ma demande', 'Votre demande est enregistrée')
  const events: [string, Record<string, string>?][] = await page.evaluate(() => (window as any).__events)
  expect(events.map(e => e[0])).toEqual(['formulaire-ouvert', 'formulaire-debut', 'formulaire-etape', 'formulaire-etape', 'formulaire-etape', 'formulaire-envoye'])
  expect(events.at(-1)![1]).toEqual({ categorie: 'application-web' })
  expect(JSON.stringify(events)).not.toMatch(/camille|atelier/i)
})

test('présélection par ?type=, catégorie inconnue ignorée', async ({ page }) => {
  await open(page, '?type=creation-site-internet')
  await expect(page.getByLabel('Site internet')).toBeChecked()
  await open(page, '?type=pirate')
  await expect(page.locator('[name=project_types]:checked')).toHaveCount(0)
})

test('depuis un univers IA de l’accueil, « En parler » ouvre le formulaire sur la prestation IA', async ({ page }) => {
  form = { ...FORM, types: [...FORM.types, { slug: 'intelligence-artificielle', label: 'Intelligence artificielle' }] }
  await page.goto(`${SITE}/`)
  await expect(page.locator('.content')).toHaveAttribute('style', /--footer-h/)
  await page.locator('#ia .orc-card.on').getByRole('link', { name: 'En parler' }).press('Enter')
  await page.waitForURL('**/contact?type=intelligence-artificielle')
  await expect(page.getByLabel('Intelligence artificielle')).toBeChecked()
})

test('double clic : une étape à la fois, un seul envoi', async ({ page }) => {
  await open(page)
  await page.getByLabel('Application web').check()
  await page.getByLabel('Une idée', { exact: true }).check()
  await page.getByLabel('Décrivez votre projet').fill('Suivre les commandes.')
  await page.waitForTimeout(450)
  await page.locator('.cta').dblclick()
  await expect(heading(page)).toHaveText('Votre besoin')
  await go(page, 'Continuer', 'Vos coordonnées')
  await page.getByLabel('Un particulier').check()
  await page.getByLabel('Votre nom').fill('Camille')
  await page.getByLabel('Votre e-mail').fill('camille@test.local')
  await page.waitForTimeout(450)
  await page.locator('.cta').dblclick()
  await expect(heading(page)).toHaveText('Relire et envoyer')
  expect(received).toHaveLength(0) // jamais d'envoi sans relecture
  reply.delay = 300
  await page.waitForTimeout(450)
  await page.locator('.cta').dblclick()
  await expect(heading(page)).toHaveText('Votre demande est enregistrée')
  expect(received).toHaveLength(1)
})

test('erreurs de saisie : annoncées, reliées au champ, focus sur le premier', async ({ page }) => {
  await open(page)
  await page.waitForTimeout(450)
  await page.getByRole('button', { name: 'Continuer' }).click()
  await expect(page.locator('[data-invalid]')).toHaveCount(3)
  await expect(page.locator('[name=project_types]').first()).toBeFocused()
  await expect(page.getByLabel('Décrivez votre projet')).toHaveAttribute('aria-describedby', 'e-description h-description')
  await expect(page.locator('#e-description')).toBeVisible()
})

test('échec de l’envoi : saisie gardée, même identifiant au nouvel essai', async ({ page }) => {
  await open(page)
  await fillToRecap(page)
  for (const [status, text] of [[503, 'L’envoi n’a pas abouti'], [429, 'Trop de demandes']] as const) {
    reply = { status, body: { message: 'x' } }
    await page.waitForTimeout(450)
    await page.getByRole('button', { name: 'Envoyer ma demande' }).click()
    await expect(page.getByRole('alert').filter({ hasText: text })).toBeVisible()
    await expect(page.locator('.form')).toContainText('Camille Test')
  }
  reply = { status: 200, body: { reference: 'P-ABCD2345' } }
  await go(page, 'Envoyer ma demande', 'Votre demande est enregistrée')
  expect(new Set(received.map(r => r.submission_id)).size).toBe(1)
  expect(received).toHaveLength(3)
})

test('contenu corrigé après un échec : nouvel identifiant, la correction n’est pas prise pour un doublon', async ({ page }) => {
  await open(page)
  await fillToRecap(page)
  reply = { status: 503, body: {} }
  await page.waitForTimeout(450)
  await page.getByRole('button', { name: 'Envoyer ma demande' }).click()
  await expect(page.getByRole('alert')).toBeVisible()
  await page.getByRole('button', { name: 'Modifier : Vos coordonnées' }).click()
  await page.getByLabel('Votre e-mail').fill('corrige@test.local')
  await go(page, 'Relire ma demande', 'Relire et envoyer')
  reply = { status: 201, body: { reference: 'P-ABCD2345' } }
  await go(page, 'Envoyer ma demande', 'Votre demande est enregistrée')
  expect(received.map(r => r.email)).toEqual(['camille@test.local', 'corrige@test.local'])
  expect(received[0]!.submission_id).not.toBe(received[1]!.submission_id)
})

test('refus du serveur : retour à l’étape du champ', async ({ page }) => {
  await open(page)
  await fillToRecap(page)
  reply = { status: 422, body: { errors: { email: ['Indiquez une adresse e-mail valide.'] } } }
  await go(page, 'Envoyer ma demande', 'Vos coordonnées')
  await expect(page.locator('#e-email')).toHaveText('Indiquez une adresse e-mail valide.')
  await expect(page.getByLabel('Votre e-mail')).toBeFocused()
})

test('champ piège rempli par une extension : refus expliqué, saisie gardée, nouvel essai accepté', async ({ page }) => {
  await open(page)
  await fillToRecap(page)
  await page.locator('[name=contact_ref]').evaluate((el: HTMLInputElement) => { el.value = 'x'; el.dispatchEvent(new Event('input', { bubbles: true })) })
  reply = { status: 422, body: { code: 'blocked', message: 'x' } }
  await page.waitForTimeout(450)
  await page.getByRole('button', { name: 'Envoyer ma demande' }).click()
  await expect(page.getByRole('alert').filter({ hasText: 'protection contre les robots' })).toBeVisible()
  await expect(page.locator('.form')).toContainText('Camille Test')
  reply = { status: 201, body: { reference: 'P-ABCD2345' } }
  await go(page, 'Envoyer ma demande', 'Votre demande est enregistrée')
  expect(received.map(r => r.website)).toEqual(['x', ''])
  expect(received[0]!.submission_id).toBe(received[1]!.submission_id)
})

/** Script Turnstile joué localement : aucun appel ne sort. Chaque rendu ou relance donne un nouveau jeton. */
const FAKE_TURNSTILE = `(() => {
  let n = 0, options
  const pass = () => setTimeout(() => window.__hold || options.callback('jeton-' + ++n), 50)
  window.__widget = () => options
  window.turnstile = {
    render: (el, o) => { options = o; el.textContent = 'widget'; pass(); return 'w1' },
    reset: () => { window.__resets = (window.__resets ?? 0) + 1; pass() },
    remove: () => { options = undefined },
  }
})()`
async function verified(page: Page, script: { ok: boolean } = { ok: true }) {
  form = { ...FORM, protection: 'turnstile' }
  const asked: string[] = []
  await page.route('https://challenges.cloudflare.com/**', (route) => {
    asked.push(route.request().url())
    return script.ok ? route.fulfill({ contentType: 'text/javascript', body: FAKE_TURNSTILE }) : route.abort()
  })
  await open(page)
  return asked
}
const check = (page: Page) => page.locator('.check [role=status]')

test('vérification : script demandé à la relecture seulement, jeton envoyé, renouvelé après un refus', async ({ page }) => {
  const asked = await verified(page)
  await page.waitForTimeout(300)
  expect(asked).toEqual([])
  await fillToRecap(page)
  await expect(check(page)).toHaveText('Vérification anti-robots réussie.')
  expect(asked).toEqual(['https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'])
  expect(await page.evaluate(() => { const o = (window as any).__widget(); return [o.sitekey, o.action, o.theme] })).toEqual(['1x00000000000000000000AA', 'project-request', 'light'])

  for (const [status, code, text] of [[422, 'verification', 'a expiré ou a échoué'], [503, 'verification-unavailable', 'est indisponible']] as const) {
    reply = { status, body: { code } }
    await page.waitForTimeout(450)
    await page.getByRole('button', { name: 'Envoyer ma demande' }).click()
    await expect(page.getByRole('alert').filter({ hasText: text })).toContainText('Votre saisie est conservée')
    await expect(check(page)).toHaveText('Vérification anti-robots réussie.')
  }
  reply = { status: 201, body: { reference: 'P-ABCD2345' } }
  await go(page, 'Envoyer ma demande', 'Votre demande est enregistrée')
  expect(received.map(r => r.verification)).toEqual(['jeton-1', 'jeton-2', 'jeton-3'])
  expect(new Set(received.map(r => r.submission_id)).size).toBe(1)
})

test('vérification expirée pendant la relecture : pas d’envoi sans jeton, puis envoi avec le nouveau', async ({ page }) => {
  await verified(page)
  await fillToRecap(page)
  await expect(check(page)).toHaveText('Vérification anti-robots réussie.')
  await page.evaluate(() => (window as any).__widget()['expired-callback']())
  await expect(check(page)).toHaveText('Vérification anti-robots en cours…')
  await page.waitForTimeout(450)
  await page.getByRole('button', { name: 'Envoyer ma demande' }).click()
  await expect(page.getByRole('alert').filter({ hasText: 'n’est pas terminée' })).toBeVisible()
  expect(received).toHaveLength(0)
  await page.evaluate(() => (window as any).__widget().callback('jeton-neuf'))
  await go(page, 'Envoyer ma demande', 'Votre demande est enregistrée')
  expect(received[0]!.verification).toBe('jeton-neuf')
})

test('réponse perdue puis vérification impossible : la même demande repart sans jeton, pas une demande modifiée ou refusée', async ({ page }) => {
  await verified(page)
  await fillToRecap(page)
  await expect(check(page)).toHaveText('Vérification anti-robots réussie.')
  await page.evaluate(() => { (window as any).__hold = true })
  const send = async (text: string) => {
    await page.waitForTimeout(450)
    await page.getByRole('button', { name: 'Envoyer ma demande' }).click()
    await expect(page.getByRole('alert').filter({ hasText: text })).toBeVisible()
  }
  reply = { status: 502, body: {} }
  await send('L’envoi n’a pas abouti')
  reply = { status: 429, body: {} }
  await send('Trop de demandes')
  reply = { status: 422, body: { code: 'verification' } }
  await send('a expiré ou a échoué')
  expect(received.map(r => r.verification)).toEqual(['jeton-1', undefined, undefined])
  expect(new Set(received.map(r => r.submission_id)).size).toBe(1)
  await send('n’est pas terminée')
  expect(received).toHaveLength(3)

  await page.evaluate(() => (window as any).__widget().callback('jeton-neuf'))
  reply = { status: 502, body: {} }
  await send('L’envoi n’a pas abouti')
  await page.getByRole('button', { name: 'Modifier : Vos coordonnées' }).click()
  await page.getByLabel('Votre e-mail').fill('corrige@test.local')
  await go(page, 'Relire ma demande', 'Relire et envoyer')
  await send('n’est pas terminée')
  expect(received).toHaveLength(4)
  await page.getByRole('button', { name: 'Modifier : Vos coordonnées' }).click()
  await page.getByLabel('Votre e-mail').fill('camille@test.local')
  await go(page, 'Relire ma demande', 'Relire et envoyer')
  reply = { status: 200, body: { reference: 'P-ABCD2345' } }
  await go(page, 'Envoyer ma demande', 'Votre demande est enregistrée')
  expect(received[4]!.verification).toBeUndefined()
  expect(received[4]!.submission_id).toBe(received[0]!.submission_id)
})

test('réponse perdue, page quittée puis vérification impossible : la même demande repart sans jeton', async ({ page }) => {
  await verified(page)
  await fillToRecap(page)
  await expect(check(page)).toHaveText('Vérification anti-robots réussie.')
  await page.evaluate(() => { (window as any).__hold = true })
  reply = { status: 502, body: {} }
  await page.waitForTimeout(450)
  await page.getByRole('button', { name: 'Envoyer ma demande' }).click()
  await expect(page.getByRole('alert').filter({ hasText: 'L’envoi n’a pas abouti' })).toBeVisible()
  await page.getByRole('link', { name: '← Accueil' }).click()
  await page.locator('.hero-actions > .cta').click()
  await expect(heading(page)).toHaveText('Relire et envoyer')
  reply = { status: 200, body: { reference: 'P-ABCD2345' } }
  await go(page, 'Envoyer ma demande', 'Votre demande est enregistrée')
  expect(received.map(r => r.verification)).toEqual(['jeton-1', undefined])
  expect(received[0]!.submission_id).toBe(received[1]!.submission_id)
})

test('script de vérification bloqué : saisie gardée, e-mail proposé, relance au clavier', async ({ page }) => {
  const script = { ok: false }
  await verified(page, script)
  await fillToRecap(page)
  await expect(check(page)).toHaveText('La vérification anti-robots n’a pas pu se faire.')
  await page.waitForTimeout(450)
  await page.getByRole('button', { name: 'Envoyer ma demande' }).click()
  await expect(page.getByRole('alert').getByRole('link')).toHaveAttribute('href', /^mailto:/)
  expect(received).toHaveLength(0)
  script.ok = true
  await page.getByRole('button', { name: 'Relancer la vérification' }).press('Enter')
  await expect(check(page)).toHaveText('Vérification anti-robots réussie.')
  await go(page, 'Envoyer ma demande', 'Votre demande est enregistrée')
})

test('sans vérification exigée, aucun script tiers ; exigée sans clé publique, l’e-mail remplace le formulaire', async ({ page, request }) => {
  const asked: string[] = []
  await page.route('https://challenges.cloudflare.com/**', (route) => { asked.push(route.request().url()); return route.abort() })
  await open(page)
  await fillToRecap(page)
  await expect(page.locator('.check')).toHaveCount(0)
  expect(asked).toEqual([])
  expect(await (await request.get(`${SITE}/confidentialite`)).text()).not.toContain('Turnstile')

  form = { ...FORM, protection: 'turnstile' }
  expect(await (await request.get(`${SITE}/confidentialite`)).text()).toContain('Turnstile')
  await page.goto(`${UNKEYED}/contact`)
  await expect(page.locator('.by-mail a')).toBeVisible()
  await expect(page.locator('form')).toHaveCount(0)
})

test('budget demandé seulement si des tranches existent', async ({ page }) => {
  for (const budgets of [[], [{ slug: 'a-definir', label: 'À définir ensemble' }]]) {
    form = { ...FORM, budgets }
    await open(page, '?type=application-web')
    await page.getByLabel('Une idée', { exact: true }).check()
    await page.getByLabel('Décrivez votre projet').fill('Suivre les commandes.')
    await go(page, 'Continuer', 'Votre besoin')
    await expect(page.getByLabel('À définir ensemble')).toHaveCount(budgets.length)
  }
})

test('fermé, en panne ou réponse illisible : e-mail à la place du formulaire', async ({ page }) => {
  for (const f of [{ ...FORM, open: false, legal: null }, null, '<html>']) {
    form = f
    await page.goto(`${SITE}/contact`)
    await expect(page.locator('.by-mail a')).toBeVisible()
    await expect(page.locator('form')).toHaveCount(0)
  }
})

test('sans API : e-mail, et pages légales sans information inventée', async ({ page, baseURL }) => {
  await page.goto(`${baseURL}/contact`)
  await expect(page.locator('.by-mail a')).toBeVisible()
  await page.goto(`${baseURL}/mentions-legales`)
  await expect(page.locator('main')).toContainText('n’est pas disponible pour le moment')
  await expect(page.locator('main')).not.toContainText('SIRET')
})

test('pages légales : identité configurée, durée réelle, accès depuis l’accueil', async ({ page, request }) => {
  const legal = await (await request.get(`${SITE}/mentions-legales`)).text()
  for (const v of [LEGAL.name, LEGAL.siret, LEGAL.hostName]) expect(legal).toContain(v)
  expect(await (await request.get(`${SITE}/confidentialite`)).text()).toContain('12 mois')
  const home = await (await request.get(`${SITE}/`)).text()
  for (const path of ['/contact', '/mentions-legales', '/confidentialite']) expect(home).toContain(`href="${path}"`)
  await page.goto(`${SITE}/confidentialite`)
  await page.locator('footer a[href="/mentions-legales"]').click()
  await expect(page.locator('h1')).toHaveText('Mentions légales')
})

test('clavier seul : le formulaire se remplit et s’envoie', async ({ page }) => {
  await open(page)
  const press = async (...keys: string[]) => { for (const k of keys) await page.keyboard.press(k) }
  await page.locator('[name=project_types]').first().focus()
  await press('Space', 'Tab', 'Tab', 'Space', 'Tab')
  await page.keyboard.type('Suivre les commandes.')
  await page.waitForTimeout(450)
  await press('Tab', 'Enter')
  await expect(heading(page)).toHaveText('Votre besoin')
  await expect(heading(page)).toBeFocused()
  await page.waitForTimeout(450)
  await page.locator('[name=existing_url]').focus()
  await press('Enter')
  await expect(heading(page)).toHaveText('Vos coordonnées')
  await press('Tab', 'Space', 'Tab')
  await page.keyboard.type('Camille')
  await press('Tab')
  await page.keyboard.type('camille@test.local')
  await page.waitForTimeout(450)
  await press('Enter')
  await expect(heading(page)).toHaveText('Relire et envoyer')
  await page.waitForTimeout(450)
  await page.locator('.cta').focus()
  await press('Enter')
  await expect(heading(page)).toHaveText('Votre demande est enregistrée')
})

for (const colorScheme of ['light', 'dark'] as const) {
  test(`360×640, thème ${colorScheme} : rien ne déborde, contrastes AA, aucune erreur console`, async ({ page }) => {
    const errors: string[] = []
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })
    page.on('pageerror', e => errors.push(e.message))
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' })
    await page.setViewportSize({ width: 360, height: 640 })
    await verified(page)
    const check = async (label: string) => {
      const found = await page.evaluate(() => {
        const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!
        const rgb = (c: string, over?: number[]) => {
          ctx.clearRect(0, 0, 1, 1)
          if (over) { ctx.fillStyle = `rgb(${over})`; ctx.fillRect(0, 0, 1, 1) }
          ctx.fillStyle = c; ctx.fillRect(0, 0, 1, 1)
          return [...ctx.getImageData(0, 0, 1, 1).data].slice(0, 3)
        }
        const lum = (c: number[]) => c.map(v => v / 255).map(v => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i]!, 0)
        const low: string[] = []
        for (const el of document.querySelectorAll<HTMLElement>('main *')) {
          if (!el.checkVisibility() || el.closest('.trap') || ![...el.childNodes].some(n => n.nodeType === 3 && n.textContent!.trim())) continue
          const chain: Element[] = []
          for (let e: Element | null = el; e; e = e.parentElement) chain.unshift(e)
          const bg = chain.reduce<number[]>((over, e) => rgb(getComputedStyle(e).backgroundColor, over), [0, 0, 0])
          const [a, b] = [lum(rgb(getComputedStyle(el).color, bg)), lum(bg)].sort((x, y) => y - x) as [number, number]
          const ratio = (a + 0.05) / (b + 0.05)
          if (ratio < 4.5) low.push(`${ratio.toFixed(2)} ${el.textContent!.trim().slice(0, 40)}`)
        }
        return { low, overflow: document.documentElement.scrollWidth - innerWidth }
      })
      expect(found, label).toEqual({ low: [], overflow: 0 })
    }
    await page.getByRole('button', { name: 'Continuer' }).click({ delay: 450 })
    await check('étape 1 avec erreurs')
    await fillToRecap(page)
    await check('récapitulatif')
    await go(page, 'Envoyer ma demande', 'Votre demande est enregistrée')
    await check('confirmation')
    expect(errors).toEqual([])
  })
}

test.describe('sans script', () => {
  test.use({ javaScriptEnabled: false })
  test('lien e-mail visible, formulaire masqué', async ({ page }) => {
    await page.goto(`${SITE}/contact`)
    await expect(page.locator('.by-mail a')).toBeVisible()
    await expect(page.locator('form')).toBeHidden()
    await expect(page.locator('h1')).toHaveText('Parlons de votre projet')
  })
})
