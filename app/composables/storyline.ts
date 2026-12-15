/**
 * Storyline du nuage de particules : relie le scroll aux SECTIONS plutôt qu'à
 * la hauteur brute de la page. Pur (aucune dépendance DOM/Vue) → testable.
 *
 * 1. `sectionProgress` : position de scroll → « espace sections » s, où la
 *    section i vaut exactement i quand son haut atteint le haut du viewport.
 *    Indépendant des hauteurs (Méthode épinglée en desktop, empilée en mobile).
 * 2. `storyProgress` : s → progression moteur p ∈ [0,1]. Le moteur pose une
 *    forme pure (et une position caméra clé) à p = 0, 1/3, 2/3, 1 ; les paliers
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

// Ordre des sections : 0 Profil, 1 À propos, 2 Projets, 3 Méthode, 4 Stack (5 : Journal, retiré pour l'instant).
// Formes du moteur : 0 nuage, 1/3 sphère, 2/3 grille, 1 tore.
// « Du signal à la structure » : la sphère devient grille PENDANT l'épinglage
// de la Méthode (s ∈ [3, ~3.64] en desktop), au fil de ses 3 étapes.
export const STORY: ReadonlyArray<readonly [s: number, p: number]> = [
  [0, 0], [0.3, 0], // Profil : nébuleuse posée
  [1, 1 / 3], [3.15, 1 / 3], // À propos → début Méthode : sphère
  [3.55, 2 / 3], [3.65, 2 / 3], // Méthode : sphère → grille
  [4, 1], [5, 1], // Stack, Journal : tore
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
