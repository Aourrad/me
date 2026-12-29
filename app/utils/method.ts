// Temps → étape du contenu : cadrage (1), architecture (2 à 5), livraison (6).
const STEP_OF = [0, 1, 1, 1, 1, 2] as const
export const BEATS = STEP_OF.length

/** Seule source de l'élément actif du schéma et de l'étape, pour une progression 0→1. Pur → testable. */
export function methodState(p: number): { beat: number, step: number } {
  const beat = Math.max(1, Math.min(BEATS, Math.floor(p * BEATS) + 1))
  return { beat, step: STEP_OF[beat - 1]! }
}
