import type { H3Event } from 'h3'
import { isHomeContent } from '~~/shared/homeContent'
import { siteOrigin } from '~~/shared/site'

/** Base de l'API vue du serveur (vide : aucune). Ne dépend pas de `cmsEnabled`, qui ne concerne que la home. */
export function apiBase(event: H3Event): string {
  const cfg = useRuntimeConfig(event)
  return String(cfg.apiInternalBase || cfg.public.apiBase || '')
}

/** Base de l'API des listes, `null` sans CMS : même règle que `resolveArticleApi` côté pages. */
export const listApi = (event: H3Event) => apiBase(event) || (useRuntimeConfig(event).public.cmsEnabled ? '' : null)

/** Même adresse que les pages : saisie dans l'admin, sinon celle de la requête. */
export async function publicOrigin(event: H3Event): Promise<string> {
  const base = useRuntimeConfig(event).public.cmsEnabled ? apiBase(event) : ''
  const home = base
    ? await $fetch<unknown>(`${base}/api/v1/home`, { signal: AbortSignal.timeout(1500), retry: 0 }).catch(() => null)
    : null
  // Un contenu que les pages rejettent ne doit pas donner son adresse ici.
  const url = isHomeContent(home) ? home.site?.url : undefined
  return siteOrigin(url, getRequestURL(event, { xForwardedHost: false, xForwardedProto: true }).origin)
}
