import { fetchServices, type Fetcher, type ServiceResult } from '~~/shared/services'

/**
 * Prestations publiées ; `pick` limite le payload de la page à ce qu'elle affiche.
 * `keep` : pas de second appel au remontage (changement de mouvement réduit), sinon la page perd sa hauteur et sa position.
 */
export function useServices<T>(key: string, pick: (r: ServiceResult) => T, keep = false) {
  const api = resolveArticleApi()
  const load = async () => pick(await fetchServices(api, $fetch as Fetcher))
  return keep
    ? useAsyncData(key, load, { getCachedData: (k, nuxtApp) => nuxtApp.payload.data[k] })
    : useAsyncData(key, load)
}
