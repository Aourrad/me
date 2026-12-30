import { readFileSync } from 'node:fs'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { fetchCaseStudies, isCaseStudyList } from '../shared/caseStudies'
import embedded from '../shared/case-studies.json'
import home from '../shared/home-content.json'

const read = (f: string) => readFileSync(f, 'utf8')
const drafts = JSON.parse(read('backend/database/data/case-studies-drafts.json'))

describe('études de cas', () => {
  beforeEach(() => { vi.spyOn(console, 'warn').mockImplementation(() => {}) })
  const [first] = embedded

  it('copie backend identique ; ÉPURE seule publiée, brouillons conformes et absents de la copie embarquée', () => {
    expect(read('backend/database/data/case-studies.json')).toBe(read('shared/case-studies.json'))
    expect(embedded.map(s => s.slug)).toEqual(['epure'])
    expect(isCaseStudyList([...embedded, ...drafts])).toBe(true)
  })

  it('chaque carte de l’accueil pointe vers un brouillon livré', () => {
    expect(home.projets.items.map(p => p.href)).toEqual(drafts.map((d: { slug: string }) => `/projets/${d.slug}`))
  })

  it('accepte les rubriques vides, refuse une étude incomplète', () => {
    expect(isCaseStudyList([])).toBe(true)
    expect(isCaseStudyList([{ ...first, context: null, decisions: [], tools: [], results: [], services: [] }])).toBe(true)
    for (const bad of [{ problem: '' }, { role: null }, { context: '' }, { context: undefined }, { tools: null }, { results: [null] }, { decisions: [{ k: 'x' }] }])
      expect(isCaseStudyList([{ ...first, ...bad }]), JSON.stringify(bad)).toBe(false)
  })

  it('API valide : sa liste fait foi ; panne ou réponse illisible : copie embarquée, qui ne fait pas foi', async () => {
    const ok = vi.fn().mockResolvedValue([])
    expect(await fetchCaseStudies('http://api', ok)).toEqual({ items: [], sure: true })
    expect(ok).toHaveBeenCalledWith('http://api/api/v1/case-studies', { signal: expect.any(AbortSignal), retry: 0 })
    for (const fetch of [vi.fn().mockRejectedValue(new Error('x')), vi.fn().mockResolvedValue([{ slug: 'x' }])])
      expect(await fetchCaseStudies('', fetch)).toEqual({ items: embedded, sure: false })
    expect(await fetchCaseStudies(null, ok)).toEqual({ items: embedded, sure: true })
  })
})
