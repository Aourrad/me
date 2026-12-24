/**
 * Storyline du nuage de particules : relie le scroll aux SECTIONS plutôt qu'à
 * la hauteur brute de la page. Pur (aucune dépendance DOM/Vue) → testable.
 *
 * 1. `sectionProgress` : position de scroll → « espace sections » s, où la
 *    section i vaut exactement i quand son haut atteint le haut du viewport.
 *    Indépendant des hauteurs (Méthode épinglée en desktop, empilée en mobile).
 * 2. `storyProgress` : s → progression moteur p ∈ [0,1]. Le moteur pose une
 *    forme pure (et une position caméra clé) à p = 0, .25, .5, .75, 1 ; les paliers
 *    de la table gardent une forme posée le temps d'une ou plusieurs sections.
 */

/** Haut (en px de scroll) de chaque section, bornés à [0, max]. */
export function sectionProgress(y: number, tops: number[]): number {
  if (tops.length < 2) return 0
  const last = tops.length - 1
  if (y <= tops[0]!) return 0
  for (let i = 0; i < last; i++) {
    const a = tops[i]!, b = tops[i + 1]!
    if (y < b) return i + (b > a ? (y - a) / (b - a) : 1)
  }
  return last
}

// Ordre des sections : 0 Profil, 1 À propos, 2 Projets, 3 Méthode, 4 IA, 5 Stack.
// Formes du moteur : 0 nébuleuse, .25 sphère, .5 constellations, .75 grille, 1 tore.
// La grille est formée à 3.48 : c'est là qu'atterrit le menu sur la Méthode épinglée.
export const STORY: ReadonlyArray<readonly [s: number, p: number]> = [
  [0, 0], [0.3, 0],
  [0.9, 0.25], [1.5, 0.25],
  [1.95, 0.5], [3, 0.5],
  [3.48, 0.75], [4.6, 0.75],
  [5, 1],
]

// Sans épinglage (≤ 860 px) : la grille est formée dès l'entrée dans Méthode.
export const STORY_MOBILE: typeof STORY = [
  [0, 0], [0.3, 0],
  [0.9, 0.25], [1.5, 0.25],
  [1.95, 0.5], [2.4, 0.5],
  [3, 0.75], [4.6, 0.75],
  [5, 1],
]

/** Interpolation linéaire par morceaux sur STORY (bornée aux extrémités). */
export function storyProgress(s: number, table = STORY): number {
  const first = table[0]!, end = table[table.length - 1]!
  if (s <= first[0]) return first[1]
  if (s >= end[0]) return end[1]
  for (let i = 0; i < table.length - 1; i++) {
    const [s0, p0] = table[i]!, [s1, p1] = table[i + 1]!
    if (s <= s1) return p0 + (p1 - p0) * ((s - s0) / (s1 - s0))
  }
  return end[1]
}

/** Intensité du réseau neuronal (0..1) : section IA seule, éteint à s = 4,6. */
export function linksAmount(s: number): number {
  return Math.max(0, Math.min(1, (s - 3.8) / 0.2, (4.6 - s) / 0.2))
}
