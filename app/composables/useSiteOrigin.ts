import { siteOrigin } from '~~/shared/site'

/** Origine des URL absolues : adresse saisie dans l'admin, sinon celle de la requête. */
export async function useSiteOrigin(): Promise<string> {
  const fallback = useRequestURL().origin // lu avant l'await : contexte Nuxt requis
  const { data } = await useHomeContent()
  return siteOrigin(data.value.content.site?.url, fallback)
}
