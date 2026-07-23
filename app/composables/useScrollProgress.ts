/**
 * Progression de scroll [0..1] partagée entre la page (qui la calcule via Lenis)
 * et le layout (qui monte le canvas WebGL persistant). Via `useState`, la même
 * ref survit aux changements de route → le moteur three n'est jamais recréé.
 */
export function useScrollProgress() {
  return useState<number>('scrollProgress', () => 0)
}
