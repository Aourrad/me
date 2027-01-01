import { readFileSync } from 'node:fs'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { fetchServices, isServiceList } from '../shared/services'
import embedded from '../shared/services.json'

describe('prestations', () => {
  beforeEach(() => { vi.spyOn(console, 'warn').mockImplementation(() => {}) })
  const [first] = embedded

  it('copie backend identique, brouillons complets et absents de la copie embarquée', () => {
    const read = (f: string) => readFileSync(f, 'utf8')
    expect(read('backend/database/data/services.json')).toBe(read('shared/services.json'))
    const drafts = JSON.parse(read('backend/database/data/services-drafts.json'))
    expect(isServiceList([...embedded, ...drafts])).toBe(true)
    expect(new Set([...embedded, ...drafts].map(s => s.slug)).size).toBe(8)
    expect(embedded.map(s => s.slug)).toEqual(['creation-site-internet', 'application-web', 'architecture-conseil', 'infrastructure-hebergement', 'accompagnement-numerique'])
  })

  it('accepte une liste vide et une fiche sans question, refuse une fiche incomplète', () => {
    expect(isServiceList([])).toBe(true)
    expect(isServiceList([{ ...first, faq: [] }])).toBe(true)
    expect(isServiceList([{ ...first, offers: ['\u00A0'] }])).toBe(true)
    for (const bad of [{ title: '' }, { offers: [] }, { offers: [null] }, { steps: [{ b: 'x' }] }, { costs: null }, { faq: null }])
      expect(isServiceList([{ ...first, ...bad }]), JSON.stringify(bad)).toBe(false)
    for (const bad of [null, {}, [null], '<html>']) expect(isServiceList(bad)).toBe(false)
  })

  it('mesures de protection : absentes ou nulles acceptées, mention inconnue refusée', () => {
    const m = { k: 'x', p: 'y', scope: 'inclus' }
    for (const ok of [undefined, null, [], [m]]) expect(isServiceList([{ ...first, protection: ok }])).toBe(true)
    for (const bad of [{}, [null], [{ ...m, p: '' }], [{ ...m, scope: 'gratuit' }], [{ ...m, scope: 'toString' }]])
      expect(isServiceList([{ ...first, protection: bad }]), JSON.stringify(bad)).toBe(false)
    expect(embedded.map(s => s.protection.length)).toEqual([0, 0, 0, 11, 0])
  })

  it('API valide : sa liste fait foi, même vide', async () => {
    const fetch = vi.fn().mockResolvedValue([])
    expect(await fetchServices('http://api', fetch)).toEqual({ items: [], sure: true })
    expect(fetch).toHaveBeenCalledWith('http://api/api/v1/services', { signal: expect.any(AbortSignal), retry: 0 })
  })

  it('panne ou réponse illisible : aucune fiche, la copie embarquée ferait réapparaître une dépubliée', async () => {
    for (const fetch of [vi.fn().mockRejectedValue(new Error('x')), vi.fn().mockResolvedValue([{ slug: 'x' }])])
      expect(await fetchServices('', fetch)).toEqual({ items: [], sure: false })
  })

  it('sans API : copie embarquée, sans appel', async () => {
    const fetch = vi.fn()
    expect(await fetchServices(null, fetch)).toEqual({ items: embedded, sure: true })
    expect(fetch).not.toHaveBeenCalled()
  })
})
