import { isHomeContent, type HomeContent, type HomeDefaults } from '~~/shared/homeContent'
import embedded from '~~/shared/home-content.json'

export type HomeSource = 'cms' | 'fallback' | 'static'
export type HomeReason = 'timeout' | 'http' | 'network' | 'invalid'
export type HomeResult = { content: HomeContent & HomeDefaults, source: HomeSource, reason?: HomeReason }

type Fetcher = (url: string, opts: { signal: AbortSignal, retry: number }) => Promise<unknown>

const content = embedded as HomeContent & HomeDefaults
const { hero, footer, parcours, iaPage } = content

function reasonOf(err: unknown): HomeReason {
  const e = err as { statusCode?: number, response?: unknown, cause?: { name?: string }, name?: string }
  if (e?.cause?.name === 'TimeoutError' || e?.name === 'TimeoutError') return 'timeout'
  if (e?.statusCode || e?.response) return 'http'
  return 'network'
}

/**
 * Contenu de la home : tout le CMS ou tout l'embarqué (jamais de mélange),
 * sauf les blocs apparus plus tard et toujours affichés : absents, ils viennent de l'embarqué.
 * `base` vide + CMS actif = même origine (URL relative), cas de la prod.
 */
export async function fetchHome(opts: { enabled: boolean, base: string, fetch: Fetcher }): Promise<HomeResult> {
  if (!opts.enabled) return { content, source: 'static' }
  const t0 = Date.now()
  let reason: HomeReason
  try {
    // `signal` et non `timeout` : ofetch désarme son délai dès les en-têtes, le corps resterait sans limite.
    const data = await opts.fetch(`${opts.base}/api/v1/home`, { signal: AbortSignal.timeout(1500), retry: 0 })
    if (isHomeContent(data)) return { content: { hero, footer, parcours, iaPage, ...data }, source: 'cms' }
    reason = 'invalid'
  }
  catch (err) {
    reason = reasonOf(err)
  }
  console.warn('[home-content] fallback', { reason, ms: Date.now() - t0 })
  return { content, source: 'fallback', reason }
}

/** SSR + navigation client ; le résultat passe dans le payload (pas de second appel à l'hydratation). */
export function useHomeContent() {
  // Lus dans le setup : useRuntimeConfig n'est plus disponible après un await.
  const enabled = Boolean(useRuntimeConfig().public.cmsEnabled)
  const base = resolveApiBase()
  return useAsyncData('home', () => fetchHome({ enabled, base, fetch: $fetch as Fetcher }), {
    default: (): HomeResult => ({ content, source: 'static' }),
    // app.vue et la page la lisent toutes deux : sans cela, le serveur la redemande à chaque lecture.
    getCachedData: (key, nuxtApp) => nuxtApp.payload.data[key],
    // Lue en même temps par SiteHead et la page : la seconde rejoint l'appel en cours.
    dedupe: 'defer',
  })
}
