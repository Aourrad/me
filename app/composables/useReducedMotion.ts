/**
 * Clé qui change quand la préférence « moins d'animations » bascule : la page est
 * remontée, donc chaque lecteur de la préférence la relit et Lenis / la scène WebGL
 * sont détruits puis recréés.
 */
export function useReducedMotionKey() {
  const key = ref(0)
  let mq: MediaQueryList | undefined
  const bump = () => { key.value++ }
  onMounted(() => {
    mq = matchMedia('(prefers-reduced-motion: reduce)')
    mq.addEventListener('change', bump)
  })
  onBeforeUnmount(() => mq?.removeEventListener('change', bump))
  return key
}
