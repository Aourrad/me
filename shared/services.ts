/** Prestations : contrat de GET /api/v1/services et lecture avec repli. Pur → partagé app, plan du site et tests. */
import { fetchList, list, text, type Fetcher } from './cmsList'

export type Service = {
  slug: string, name: string, title: string, need: string, lead: string, body: string, description: string
  offers: string[], examples: string[]
  protection?: { k: string, p: string, scope: keyof typeof SCOPES }[] | null // absent d'une API plus ancienne
  steps: { b: string, p: string }[], costs: { k: string, p: string }[], faq: { q: string, a: string }[]
}
/** Ce que couvre l'offre pour chaque mesure de protection ; mêmes clés que Service::SCOPES (Laravel). */
export const SCOPES = { inclus: 'Inclus', option: 'En option', tiers: 'Facturé par un fournisseur', etude: 'À étudier ensemble' } as const
const TEXTS = ['slug', 'name', 'title', 'need', 'lead', 'body', 'description'] as const

const isService = (x: any): x is Service =>
  !!x && TEXTS.every(k => text(x[k])) && list(x.offers, text) && list(x.examples, text)
  && list(x.steps, s => text(s?.b) && text(s?.p)) && list(x.costs, c => text(c?.k) && text(c?.p))
  && (x.protection == null || list(x.protection, m => text(m?.k) && text(m?.p) && Object.hasOwn(SCOPES, m.scope), 0))
  && list(x.faq, f => text(f?.q) && text(f?.a), 0)

export const isServiceList = (x: unknown): x is Service[] => list(x, isService, 0)

export const fetchServices = (api: string | null, fetch: Fetcher) =>
  fetchList(api, 'services', fetch, isServiceList, () => import('./services.json') as Promise<{ default: Service[] }>)
