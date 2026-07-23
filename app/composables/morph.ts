/**
 * Cœur mathématique du morphing des particules — extrait pour être testable
 * sans WebGL. C'est le MIROIR EXACT de la fonction `statePos()` du vertex shader
 * (voir useExperience.ts) : mêmes bornes, même easing. Toute divergence ici =
 * divergence visuelle entre CPU (nœuds neuronaux) et GPU (particules).
 */

/** smoothstep classique borné à [0,1]. */
export function smoothstep01(t: number): number {
  const x = Math.min(1, Math.max(0, t))
  return x * x * (3 - 2 * x)
}

/**
 * Pour une progression `p` (idéalement dans [0,1]) et `states` états de forme,
 * renvoie l'indice `i` de l'état de départ et la fraction adoucie `f` vers
 * l'état `i + 1`. On borne pour que `i + 1` reste un état valide (i ∈ [0, states-2]).
 */
export function morphSegment(p: number, states: number): { i: number; f: number } {
  const segs = states - 1
  // clamp haut à segs - epsilon pour ne jamais déборder sur states (i = segs)
  const g = Math.min(segs - 1e-3, Math.max(0, p) * segs)
  const i = Math.floor(g)
  return { i, f: smoothstep01(g - i) }
}
