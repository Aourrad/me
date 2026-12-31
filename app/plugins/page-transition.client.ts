/** Une seule transition par navigation : quand la View Transition existe, on coupe celle de Vue. */
export default defineNuxtPlugin((nuxtApp) => {
  if (!('startViewTransition' in document)) return
  useRouter().beforeEach((to) => { to.meta.pageTransition = false })
  // Le thème et les fiches ont leur propre fondu : la classe réserve ce réglage au changement de page.
  let current: ViewTransition
  nuxtApp.hook('page:view-transition:start', (transition) => {
    current = transition
    document.documentElement.classList.add('page-vt')
    transition.ready.catch(() => {}) // remplacée par la navigation suivante
    transition.finished.catch(() => {}).finally(() => { if (current === transition) document.documentElement.classList.remove('page-vt') })
  })
})
