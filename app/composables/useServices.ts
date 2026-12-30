import { fetchServices, type Fetcher, type ServiceResult } from '~~/shared/services'

/** Prestations publiées ; `pick` limite le payload de la page à ce qu'elle affiche. */
export function useServices<T>(key: string, pick: (r: ServiceResult) => T) {
  const api = resolveArticleApi()
  return useAsyncData(key, async () => pick(await fetchServices(api, $fetch as Fetcher)))
}
