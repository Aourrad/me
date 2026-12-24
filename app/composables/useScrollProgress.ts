/**
 * Progression de scroll [0..1] partagée entre la page (qui la calcule via Lenis)
 * et le canvas WebGL. Via `useState`, la ref survit aux changements de route ; le
 * moteur, lui, est détruit avec la page puis recréé au retour.
 */
export function useScrollProgress() {
  return useState<number>('scrollProgress', () => 0)
}
