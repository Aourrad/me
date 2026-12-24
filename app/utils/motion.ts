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
