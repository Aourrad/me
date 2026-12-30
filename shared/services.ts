/** Prestations : contrat de GET /api/v1/services et lecture avec repli. Pur → partagé app, plan du site et tests. */
import { fetchList, list, text, type Fetcher } from './cmsList'

export type Service = {
  slug: string, name: string, title: string, need: string, lead: string, body: string, description: string
  offers: string[], examples: string[]
  steps: { b: string, p: string }[], costs: { k: string, p: string }[], faq: { q: string, a: string }[]
}
const TEXTS = ['slug', 'name', 'title', 'need', 'lead', 'body', 'description'] as const

const isService = (x: any): x is Service =>
  !!x && TEXTS.every(k => text(x[k])) && list(x.offers, text) && list(x.examples, text)
  && list(x.steps, s => text(s?.b) && text(s?.p)) && list(x.costs, c => text(c?.k) && text(c?.p))
  && list(x.faq, f => text(f?.q) && text(f?.a), 0)

export const isServiceList = (x: unknown): x is Service[] => list(x, isService, 0)

export const fetchServices = (api: string | null, fetch: Fetcher) =>
  fetchList(api, 'services', fetch, isServiceList, () => import('./services.json'))
