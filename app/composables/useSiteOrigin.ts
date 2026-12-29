import { siteOrigin } from '~~/shared/site'

/** Origine des URL absolues : adresse saisie dans l'admin, sinon celle de la requête. */
export async function useSiteOrigin(): Promise<string> {
  // Lu avant l'await (contexte Nuxt). X-Forwarded-Host ignoré : un client peut le forger.
  const fallback = useRequestURL({ xForwardedHost: false }).origin
  const { data } = await useHomeContent()
  return siteOrigin(data.value.content.site?.url, fallback)
}
