import { test, expect, type Page } from '@playwright/test'

const dialog = (page: Page) => page.getByRole('dialog', { name: 'Fiche projet' })
const more = (page: Page, i: number) => page.locator(`#projet-more-${i}`)

async function open(page: Page) {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('/')
  await expect(page.locator('.content')).toHaveAttribute('style', /--footer-h/)
  await more(page, 0).scrollIntoViewIfNeeded()
  await page.waitForTimeout(1500)
  return errors
}

test('les fiches sont dans le HTML serveur', async ({ request }) => {
  const html = await (await request.get('/')).text()
  for (const text of ['Le problème', 'Ma décision', 'Voir la fiche', 'Les utilisateurs retrouvent leurs services']) expect(html).toContain(text)
})

test('fiche au clavier : ouverture, carrousel, Échap, focus rendu à la carte affichée', async ({ page }) => {
  const errors = await open(page)
  await more(page, 0).focus()
  const at = await page.evaluate(() => scrollY)
  await page.keyboard.press('Enter')
  await expect(dialog(page)).toBeVisible()
  await expect(dialog(page).getByRole('button', { name: 'Fermer' })).toBeFocused()
  await expect(dialog(page)).toContainText('1 / 3')
  await page.keyboard.press('ArrowRight')
  await expect(dialog(page)).toContainText('2 / 3')
  await dialog(page).getByRole('button', { name: 'Projet suivant' }).click()
  await expect(dialog(page)).toContainText('3 / 3')
  await expect(dialog(page).getByRole('button', { name: 'Projet suivant' })).toBeDisabled()
  // Les raccourcis de page restent sans effet sous la fenêtre.
  await page.keyboard.press('j')
  await page.keyboard.press('Escape')
  await expect(dialog(page)).toBeHidden()
  await expect(more(page, 2)).toBeFocused()
  expect(Math.abs((await page.evaluate(() => scrollY)) - at)).toBeLessThan(5)
  expect(errors).toEqual([])
})

test('fiche à la souris : clic sur la carte, molette sans effet sur la page, clic sur le fond', async ({ page }) => {
  await open(page)
  await page.locator('#projets .card').nth(1).click()
  await expect(dialog(page)).toContainText('2 / 3')
  await expect(dialog(page).locator('article').nth(1)).not.toHaveAttribute('inert')
  const at = await page.evaluate(() => scrollY)
  await page.mouse.move(10, 10)
  await page.mouse.wheel(0, 800)
  await page.waitForTimeout(800)
  expect(await page.evaluate(() => scrollY)).toBe(at)
  await page.mouse.click(10, 10)
  await expect(dialog(page)).toBeHidden()
  await expect.poll(() => page.evaluate(() => document.documentElement.style.overflow)).toBe('')
})

test('flèches : le focus reste dans la fenêtre quand la diapositive quittée le portait', async ({ page }) => {
  await open(page)
  await more(page, 0).click()
  await dialog(page).locator('.track').focus()
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('ArrowRight')
  await expect(dialog(page)).toContainText('3 / 3')
  // Appui dans la fiche, relâchement sur le fond : la fenêtre reste ouverte.
  await page.mouse.move(640, 300); await page.mouse.down(); await page.mouse.move(5, 5); await page.mouse.up()
  await expect(dialog(page)).toBeVisible()
})

test('balayage ou molette : le focus porté par la diapositive quittée reste dans la fenêtre', async ({ page }) => {
  await open(page)
  await more(page, 0).click()
  const track = dialog(page).locator('.track')
  // Aucun lien dans les fiches de démo : on en ajoute un à la première.
  await track.locator('article').first().evaluate(a => a.insertAdjacentHTML('beforeend', '<a href="#x">lien</a>'))
  await track.locator('a').focus()
  await track.evaluate(el => { el.dispatchEvent(new WheelEvent('wheel')); el.scrollLeft = el.clientWidth })
  await expect(dialog(page)).toContainText('2 / 3')
  await expect(track).toBeFocused()
})

test('lancer une carte n’ouvre pas sa fiche', async ({ page }) => {
  await open(page)
  const box = (await page.locator('#projets .card').first().boundingBox())!
  const x = box.x + box.width / 2, y = box.y + box.height / 2
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x + 120, y + 40, { steps: 8 })
  await page.mouse.up()
  await page.waitForTimeout(800)
  await expect(dialog(page)).toBeHidden()
})

for (const [width, height] of [[360, 640], [1280, 720]] as const) {
  test(`fiche à ${width}×${height} : dans l'écran, fermeture et compteur visibles`, async ({ browser }) => {
    const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' })
    await open(page)
    await more(page, 0).click()
    for (const el of [dialog(page), dialog(page).getByRole('button', { name: 'Fermer' }), dialog(page).getByText('1 / 3')]) await expect(el).toBeInViewport({ ratio: 1 })
    expect(await dialog(page).locator('article').first().evaluate(a => a.scrollWidth - a.clientWidth)).toBeLessThanOrEqual(0)
    await page.close()
  })
}

test('l’essentiel en 30 secondes : ouverture, projet vers sa fiche, retour au bouton', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('.content')).toHaveAttribute('style', /--footer-h/)
  const opener = page.getByRole('button', { name: "L'essentiel en 30 secondes" })
  const quick = page.getByRole('dialog', { name: "L'essentiel en 30 secondes" })
  await opener.click()
  await expect(quick).toContainText('Développeur full stack')
  await expect(quick.getByRole('link', { name: 'Présenter mon projet' })).toHaveAttribute('href', '/contact')
  expect((await quick.locator('.qv').innerText()).match(/[\p{L}\d]+(?:[’'@.-][\p{L}\d]+)*/gu)!.length).toBeLessThanOrEqual(90)
  await page.keyboard.press('Escape')
  await expect(quick).toBeHidden()
  await opener.click()
  await quick.getByRole('button', { name: /Du code à la production/ }).click()
  await expect(dialog(page)).toContainText('2 / 3')
  await expect.poll(() => page.evaluate(() => document.documentElement.style.overflow)).toBe('hidden')
  await page.keyboard.press('Escape')
  await expect(opener).toBeFocused()
  await expect.poll(() => page.evaluate(() => scrollY)).toBeLessThan(5)
})

test('FAQ : après la Stack, hors menu, réponses dans le HTML serveur, dépliable au clavier', async ({ page, request }) => {
  const html = await (await request.get('/')).text()
  expect(html.indexOf('id="faq"')).toBeGreaterThan(html.indexOf('id="stack"'))
  expect(html).toContain('En Île-de-France.')
  await page.goto('/')
  await expect(page.locator('.nav a[href="#faq"]')).toHaveCount(0)
  const q = page.locator('#faq summary').first()
  await q.focus()
  await page.keyboard.press('Enter')
  await expect(page.locator('#faq details').first()).toHaveAttribute('open', '')
})

test('dans la FAQ : ↓ continue vers le bas, ↑ revient à la Stack', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await expect(page.locator('.content')).toHaveAttribute('style', /--footer-h/)
  await page.locator('#faq').evaluate(el => el.scrollIntoView())
  await expect(page.locator('.rail a.active')).toHaveAttribute('data-label', 'Stack')
  const at = await page.evaluate(() => scrollY)
  await page.keyboard.press('ArrowDown')
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(at)
  await page.keyboard.press('ArrowUp')
  await expect.poll(() => page.locator('#faq').evaluate(el => el.getBoundingClientRect().top)).toBeGreaterThan(await page.evaluate(() => innerHeight * 0.9))
})

test('sans script : fiches et FAQ lisibles, résumé non affiché', async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false })
  await page.goto('/')
  await expect(page.getByText('Les utilisateurs retrouvent leurs services')).toBeVisible()
  await expect(page.locator('#faq summary').first()).toBeVisible()
  await expect(page.getByText('Ce que je fais')).toBeHidden()
  await page.close()
})

for (const colorScheme of ['light', 'dark'] as const) {
  test(`aucun débordement horizontal aux quatre tailles, thème ${colorScheme}`, async ({ browser }) => {
    for (const [width, height] of [[360, 640], [390, 844], [1280, 720], [1440, 900]] as const) {
      const page = await browser.newPage({ viewport: { width, height }, colorScheme, reducedMotion: 'reduce' })
      await page.goto('/')
      await expect(page.locator('.content')).toHaveAttribute('style', /--footer-h/)
      expect(await page.evaluate(() => document.documentElement.scrollWidth), `${width}px`).toBeLessThanOrEqual(width)
      await page.close()
    }
  })
}

test('l’essentiel en 30 secondes : même style que les autres liens du hero', async ({ page }) => {
  await page.goto('/')
  const look = (el: Element) => {
    const s = getComputedStyle(el)
    return [s.fontSize, s.letterSpacing, s.textTransform, s.color, s.backgroundColor]
  }
  const sibling = await page.locator('.to-contact a.link-2').evaluate(look)
  expect(await page.locator('#quick-open').evaluate(look)).toEqual(sibling)
})
