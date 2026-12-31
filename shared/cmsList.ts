/** Listes publiées par le CMS (prestations, études de cas) : gardes de base et lecture avec repli. */
/** `sure` : la liste fait foi. Faux en panne : la liste est vide et un slug absent n'est pas une page inexistante. */
export type ListResult<T> = { items: T[], sure: boolean }

export type Fetcher = (url: string, opts: { signal: AbortSignal, retry: number }) => Promise<unknown>

// Pas de trim : l'admin laisse passer une espace insécable seule, qui ferait rejeter toute la liste.
export const text = (x: unknown) => typeof x === 'string' && x !== ''
export const list = (x: unknown, ok: (item: any) => boolean, min = 1) => Array.isArray(x) && x.length >= min && x.every(ok)

/**
 * Tout le CMS, ou toute la copie embarquée sans API (`null`). En panne, rien : la copie ferait
 * réapparaître une fiche dépubliée, et aucune mémoire ne prouve qu'elle est encore publiée.
 */
export async function fetchList<T>(api: string | null, name: string, fetch: Fetcher, valid: (x: unknown) => x is T[], embedded: () => Promise<{ default: T[] }>): Promise<ListResult<T>> {
  if (api !== null) {
    const data = await fetch(`${api}/api/v1/${name}`, { signal: AbortSignal.timeout(1500), retry: 0 }).catch(() => null)
    if (valid(data)) return { items: data, sure: true }
    console.warn(`[${name}] indisponible`)
    return { items: [], sure: false }
  }
  // Import différé : la copie ne pèse sur le navigateur que si elle sert.
  return { items: (await embedded()).default, sure: true }
}
