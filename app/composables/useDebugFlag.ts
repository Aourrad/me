/**
 * Flag de debug : actif si l'URL contient `?debug` (ou `?debug=1`).
 * Sert à n'afficher les HUD (progression de scroll, FPS) qu'en développement /
 * diagnostic, sans les laisser en production. SSR-safe (lit `useRoute().query`).
 */
export function useDebugFlag() {
  const route = useRoute()
  return computed(() => 'debug' in route.query && route.query.debug !== 'false')
}
