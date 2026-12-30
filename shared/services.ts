/** Prestations : contrat de GET /api/v1/services et lecture avec repli. Pur → partagé app, plan du site et tests. */
export type Service = {
  slug: string, name: string, title: string, need: string, lead: string, body: string, description: string
  offers: string[], examples: string[]
  steps: { b: string, p: string }[], costs: { k: string, p: string }[], faq: { q: string, a: string }[]
}
/** `sure` : la liste fait foi. Faux en panne : un slug absent n'est alors pas une page inexistante. */
export type ServiceResult = { items: Service[], sure: boolean }

export type Fetcher = (url: string, opts: { signal: AbortSignal, retry: number }) => Promise<unknown>

const TEXTS = ['slug', 'name', 'title', 'need', 'lead', 'body', 'description'] as const
// Pas de trim : l'admin laisse passer une espace insécable seule, qui ferait rejeter toute la liste.
const text = (x: unknown) => typeof x === 'string' && x !== ''
const list = (x: unknown, ok: (item: any) => boolean, min = 1) => Array.isArray(x) && x.length >= min && x.every(ok)

const isService = (x: any): x is Service =>
  !!x && TEXTS.every(k => text(x[k])) && list(x.offers, text) && list(x.examples, text)
  && list(x.steps, s => text(s?.b) && text(s?.p)) && list(x.costs, c => text(c?.k) && text(c?.p))
  && list(x.faq, f => text(f?.q) && text(f?.a), 0)

export const isServiceList = (x: unknown): x is Service[] => list(x, isService, 0)

/** Tout le CMS, ou toute la copie embarquée en cas de panne ou sans API (`null`). */
export async function fetchServices(api: string | null, fetch: Fetcher): Promise<ServiceResult> {
  if (api !== null) {
    const data = await fetch(`${api}/api/v1/services`, { signal: AbortSignal.timeout(1500), retry: 0 }).catch(() => null)
    if (isServiceList(data)) return { items: data, sure: true }
    console.warn('[services] fallback')
  }
  // Import différé : la copie ne pèse sur le navigateur que si elle sert.
  return { items: (await import('./services.json')).default, sure: api === null }
}
