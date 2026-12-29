/**
 * Mesure sans cookie, servie par l'edge sous /stats. Clics suivis ici, et non par
 * `data-umami-event` : Umami rechargerait alors les liens à la place de Lenis.
 */
export default defineNuxtPlugin(() => {
  const id = String(useRuntimeConfig().public.umamiId || '')
  if (id) useHead({ script: [{ src: '/stats/script.js', defer: true, 'data-website-id': id, 'data-host-url': '/stats' }] })
  addEventListener('click', (e) => {
    const el = e.target as Element
    if (el.closest?.('a[href^="mailto:"]')) trackEvent('contact')
    else if (el.closest?.('#quick-open')) trackEvent('vue-rapide')
  }, true)
})
