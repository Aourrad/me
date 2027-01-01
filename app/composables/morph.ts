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

/**
 * Forme « constellations » : amas au-dessus et au-dessous de la bande du titre.
 * La contrainte porte sur y seul : elle survit à la rotation du nuage autour de y.
 */
const CLUSTERS: ReadonlyArray<readonly [x: number, y: number, z: number]> = [
  [13, -7, 0], [4, -9, 12], [-11, -6, 8], [-10, -9, -9], [6, -6, -12], // derrière les cartes
  [8, 14, 0], [-8, 13.5, -3], // sous la navigation
]
const SPREAD = 2.6

export function constellations(count: number, rnd = Math.random): Float32Array {
  const out = new Float32Array(count * 3)
  for (let i = 0; i < count; i++) {
    const c = CLUSTERS[i % CLUSTERS.length]!
    // Point dans une boule, plus dense au centre.
    const u = rnd() * 2 - 1, th = rnd() * Math.PI * 2, r = SPREAD * rnd(), w = Math.sqrt(1 - u * u)
    out[i * 3] = c[0] + r * w * Math.cos(th)
    out[i * 3 + 1] = c[1] + r * u
    out[i * 3 + 2] = c[2] + r * w * Math.sin(th)
  }
  return out
}

/** Étoiles lointaines. La coquille englobe la caméra (z de 20 à 34) : trop proche, une étoile devient un carré visible, on l'omet. */
export function starField(count: number, rnd = Math.random): Float32Array {
  const out: number[] = []
  for (let i = 0; i < count; i++) {
    const r = 60 + rnd() * 90, th = rnd() * Math.PI * 2, ph = Math.acos(2 * rnd() - 1)
    const z = r * Math.cos(ph) - 40
    if (z < -20) out.push(r * Math.sin(ph) * Math.cos(th), r * Math.sin(ph) * Math.sin(th), z)
  }
  return new Float32Array(out)
}
