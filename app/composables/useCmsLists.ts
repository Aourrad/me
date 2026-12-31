import type { NuxtApp } from '#app'
import type { Fetcher, ListResult } from '~~/shared/cmsList'
import { fetchCaseStudies, type CaseStudy } from '~~/shared/caseStudies'
import { fetchServices, type Service } from '~~/shared/services'

/** Une liste vide peut venir d'une panne : elle est redemandée à la visite suivante. */
export function cachedUnlessEmpty(key: string, nuxtApp: NuxtApp) {
  const data = nuxtApp.payload.data[key]
  return nuxtApp.isHydrating || (Array.isArray(data) ? data.length : data) ? data : undefined
}

/**
 * Liste publiée par le CMS ; `pick` limite le payload de la page à ce qu'elle affiche.
 * `keep` : pas de second appel au remontage (changement de mouvement réduit), sinon la page perd sa hauteur et sa position.
 */
function useCmsList<L, T>(key: string, fetchAll: (api: string | null, fetch: Fetcher) => Promise<ListResult<L>>, pick: (r: ListResult<L>) => T, keep: boolean) {
  const api = resolveArticleApi()
  const load = async () => pick(await fetchAll(api, $fetch as Fetcher))
  return keep
    ? useAsyncData(key, load, { getCachedData: cachedUnlessEmpty })
    : useAsyncData(key, load)
}

export const useServices = <T>(key: string, pick: (r: ListResult<Service>) => T, keep = false) => useCmsList(key, fetchServices, pick, keep)
export const useCaseStudies = <T>(key: string, pick: (r: ListResult<CaseStudy>) => T, keep = false) => useCmsList(key, fetchCaseStudies, pick, keep)
