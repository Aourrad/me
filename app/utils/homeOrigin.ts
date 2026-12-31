/** Endroit de l'accueil quitté : section, progression dans la section, lien utilisé (sélecteur et rang). */
export interface HomeOrigin { section: string, ratio: number, trigger: { sel: string, n: number } | null }

const KEY = 'epure-origin'

export function parseOrigin(raw: string | null): HomeOrigin | null {
  try {
    const o = JSON.parse(raw ?? 'null')
    if (typeof o?.section !== 'string' || !Number.isFinite(o.ratio)) return null
    const t = o.trigger
    return { section: o.section, ratio: o.ratio, trigger: typeof t?.sel === 'string' && Number.isInteger(t.n) ? { sel: t.sel, n: t.n } : null }
  }
  catch { return null }
}

// Stockage refusé par le navigateur : pas de mémoire, le retour mène en haut.
export function readOrigin() { try { return parseOrigin(sessionStorage.getItem(KEY)) } catch { return null } }
export function writeOrigin(o: HomeOrigin | null) {
  try { if (o) sessionStorage.setItem(KEY, JSON.stringify(o)); else sessionStorage.removeItem(KEY) } catch { /* idem */ }
}

/** Trajet demandé par un lien « ← Accueil » (`asked`), puis confirmé pour la navigation en cours (`active`). */
export const homeReturn = { asked: false, active: false }
