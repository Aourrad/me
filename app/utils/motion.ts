/**
 * Jetons de mouvement : source unique des valeurs de motion-design-system.md
 * (specs/002-motion-experience). Pur → testable, importable par le moteur.
 */

/** Durées en secondes. */
export const DURATION = { instant: 0.12, fast: 0.2, normal: 0.4, slow: 0.65, cinematic: 1.2 }
export const EASING = {
  out: 'cubic-bezier(.16,1,.3,1)',
  in: 'cubic-bezier(.4,0,1,1)',
  inOut: (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2),
}
/** Amortissements λ (s⁻¹). La caméra n'en a pas : elle suit la scène. */
export const DAMPING = { scene: 14, climate: 4, pointer: 6, cursorDot: 22, cursorRing: 12, shift: 5 }
/** Décalages en secondes. */
export const STAGGER = { lines: 0.065, cards: 0.075, sections: 0.12 }
export const AMPLITUDE = { text: 16, tilt: 4, zoom: 1.035, pointer: 1.2, stars: 0.2, shoulder: 0.08 }
/** Rotation du nuage en rad/s. */
export const ROTATION = 0.036
export const LENIS = { lerp: 0.15, wheelMultiplier: 0.9, syncTouch: false }
export const JUMP = { min: 0.38, perScreen: 0.32, max: 1.65 }

/** Amortissement exponentiel : même état au même instant à toute cadence. */
export function damp(current: number, target: number, lambda: number, dt: number): number {
  return current + (target - current) * (1 - Math.exp(-lambda * dt))
}

/** Au montage (s), la scène se cale sur la position sans lissage (position restaurée). */
export const SNAP_WINDOW = 1.5

export function followProgress(current: number, target: number, elapsed: number, dt: number): number {
  return elapsed < SNAP_WINDOW ? target : damp(current, target, DAMPING.scene, dt)
}

/** Durée (s) d'un saut de section, selon la distance en hauteurs d'écran. */
export function jumpDuration(distance: number, viewport: number): number {
  const d = JUMP.min + Math.sqrt(Math.abs(distance) / viewport) * JUMP.perScreen
  return Math.min(JUMP.max, d)
}

/* ---- Paliers de qualité par résolution (D1) ---- */
export const TIERS = [1, 0.75, 0.5]

export interface Quality {
  tier: number
  /** Palier le plus bas autorisé : réduit quand un palier s'avère sans effet. */
  max: number
  /** Réseau neuronal coupé : la résolution n'était pas la cause de la lenteur. */
  lite: boolean
  low: number
  high: number
  /** Cadence d'avant la descente en cours d'essai, sinon null. */
  from: number | null
  after: number
}
export const initialQuality: Quality = { tier: 0, max: TIERS.length - 1, lite: false, low: 0, high: 0, from: null, after: 0 }

/** Décision pour une fenêtre de mesure (0,5 s) : sous 45 img/s on descend, au-dessus de 55 on remonte. */
export function nextQuality(q: Quality, fps: number): Quality {
  if (q.from !== null) {
    const after = q.after + 1
    if (after < 3) return { ...q, after }
    // Aucun gain : la résolution n'était pas la cause, on revient et on n'y retourne pas.
    return fps > q.from * 1.1
      ? { ...q, from: null, after: 0 }
      : { ...q, from: null, after: 0, tier: q.tier - 1, max: q.tier - 1, lite: true }
  }
  const low = fps < 45 ? q.low + 1 : 0
  const high = fps > 55 ? q.high + 1 : 0
  if (low >= 3 && q.tier < q.max) return { ...q, tier: q.tier + 1, low: 0, high: 0, from: fps, after: 0 }
  if (high >= 6 && q.tier > 0) return { ...q, tier: q.tier - 1, low: 0, high: 0 }
  return { ...q, low, high }
}
