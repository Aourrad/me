/**
 * Seam d'intégration CMS.
 *
 * En production, le contenu des sections (blocs) vient de l'API Laravel/Filament.
 * Chaque page est une liste ordonnée de blocs typés (hero, section, services,
 * steps, cta...) que le frontend mappe sur des composants Vue.
 *
 * Ce composable isole cet accès pour que le passage « contenu en dur → API »
 * ne touche qu'un seul endroit. Voir README pour le contrat d'API attendu.
 *
 * Ne sert PAS la home : elle a un contrat à structure fixe (useHomeContent,
 * GET /api/v1/home, shared/homeContent.ts).
 */

export interface CmsBlock {
  type: 'hero' | 'section' | 'services' | 'steps' | 'cta'
  id: string
  align?: 'l' | 'r' | 'c'
  kicker?: string
  title?: string
  lead?: string
  items?: Array<Record<string, string>>
}

export interface CmsPage {
  slug: string
  seo: { title: string; description: string; ogImage?: string }
  blocks: CmsBlock[]
}

export function useCmsPage(slug: string) {
  const config = useRuntimeConfig()
  const base = config.public.apiBase as string | undefined

  // Si l'API n'est pas configurée, on renvoie null → la page utilise son
  // contenu de repli (le prototype). Aucun crash en dev sans backend.
  if (!base) {
    return { data: ref<CmsPage | null>(null), pending: ref(false), error: ref(null) }
  }

  return useFetch<CmsPage>(`${base}/api/v1/pages/${slug}`, {
    key: `cms-page-${slug}`,
    // Le rendu SSR récupère le contenu → SEO complet (texte dans le HTML).
  })
}
