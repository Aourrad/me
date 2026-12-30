import { createServer, type ServerResponse } from 'node:http'
import type { AddressInfo } from 'node:net'
import { ofetch } from 'ofetch'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { fetchHome } from '../app/composables/useHomeContent'
import valid from '../shared/home-content.json'

const fetchErr = (props: object) => Object.assign(new Error('fetch failed'), props)

describe('fetchHome', () => {
  beforeEach(() => { vi.spyOn(console, 'warn').mockImplementation(() => {}) })

  it('static sans appel quand le CMS est désactivé', async () => {
    const fetch = vi.fn()
    const r = await fetchHome({ enabled: false, base: 'http://api', fetch })
    expect(r).toEqual({ content: valid, source: 'static' })
    expect(fetch).not.toHaveBeenCalled()
  })

  it('cms via la base fournie (SSR, base interne), signal de délai et retry 0', async () => {
    const fetch = vi.fn().mockResolvedValue(valid)
    const r = await fetchHome({ enabled: true, base: 'http://api-nginx', fetch })
    expect(r.source).toBe('cms')
    expect(fetch).toHaveBeenCalledWith('http://api-nginx/api/v1/home', { signal: expect.any(AbortSignal), retry: 0 })
  })

  it('contenu d’avant les lots 008 et 010 : seuls les blocs absents viennent de l’embarqué', async () => {
    const { hero: _, footer: __, parcours: ___, iaPage: ____, ...old } = { ...valid, about: { ...valid.about, title: 'Titre en base' } }
    const r = await fetchHome({ enabled: true, base: '', fetch: vi.fn().mockResolvedValue(old) })
    expect(r).toEqual({ content: { ...valid, about: { ...valid.about, title: 'Titre en base' } }, source: 'cms' })
  })

  it('cms en URL relative quand la base publique est vide (même origine)', async () => {
    const fetch = vi.fn().mockResolvedValue(valid)
    const r = await fetchHome({ enabled: true, base: '', fetch })
    expect(r.source).toBe('cms')
    expect(fetch.mock.calls[0][0]).toBe('/api/v1/home')
  })

  it.each([
    ['timeout', fetchErr({ cause: Object.assign(new Error('t'), { name: 'TimeoutError' }) })],
    ['http', fetchErr({ statusCode: 500 })],
    ['network', fetchErr({ cause: new TypeError('fetch failed') })],
  ])('fallback %s', async (reason, err) => {
    const r = await fetchHome({ enabled: true, base: '', fetch: vi.fn().mockRejectedValue(err) })
    expect(r).toEqual({ content: valid, source: 'fallback', reason })
    expect(console.warn).toHaveBeenCalledWith('[home-content] fallback', expect.objectContaining({ reason }))
  })

  it('fallback invalid : une seule section invalide → tout le contenu embarqué', async () => {
    const bad = { ...valid, methode: { ...valid.methode, steps: valid.methode.steps.slice(0, 2) }, about: { title: 'CMS', lead: 'CMS' } }
    const r = await fetchHome({ enabled: true, base: '', fetch: vi.fn().mockResolvedValue(bad) })
    expect(r).toEqual({ content: valid, source: 'fallback', reason: 'invalid' })
  })
})

// Vrai serveur + vrai ofetch : le délai doit couvrir les en-têtes ET le corps.
describe('fetchHome : délai total de 1500 ms', () => {
  beforeEach(() => { vi.spyOn(console, 'warn').mockImplementation(() => {}) })

  const cases: [string, (res: ServerResponse) => void][] = [
    ['sans en-têtes', () => {}],
    ['en-têtes puis corps inachevé', (res) => { res.writeHead(200, { 'content-type': 'application/json' }); res.write('{') }],
    ['erreur 500 au corps inachevé', (res) => { res.writeHead(500); res.write('x') }],
  ]

  it.each(cases)('%s → repli timeout', async (_, handler) => {
    const server = createServer((_req, res) => handler(res))
    await new Promise<void>(done => server.listen(0, '127.0.0.1', done))
    try {
      const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
      const t0 = Date.now()
      const r = await fetchHome({ enabled: true, base, fetch: ofetch })
      expect(r.reason).toBe('timeout')
      expect(Date.now() - t0).toBeLessThan(2500)
    }
    finally {
      server.closeAllConnections()
      server.close()
    }
  })
})
