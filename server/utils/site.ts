import type { H3Event } from 'h3'
import { siteOrigin } from '~~/shared/site'

/** Base de l'API vue du serveur ; vide quand le CMS est coupé. */
export function cmsBase(event: H3Event): string {
  const cfg = useRuntimeConfig(event)
  if (!cfg.public.cmsEnabled) return ''
  return String(cfg.apiInternalBase || cfg.public.apiBase || '')
}

/** Même adresse que les pages : saisie dans l'admin, sinon celle de la requête. */
export async function publicOrigin(event: H3Event): Promise<string> {
  const base = cmsBase(event)
  const home = base
    ? await $fetch<{ site?: { url?: string } }>(`${base}/api/v1/home`, { signal: AbortSignal.timeout(1500), retry: 0 }).catch(() => null)
    : null
  return siteOrigin(home?.site?.url, getRequestURL(event, { xForwardedHost: false, xForwardedProto: true }).origin)
}
