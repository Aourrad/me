/** Une seule transition par navigation : quand la View Transition existe, on coupe celle de Vue. */
export default defineNuxtPlugin(() => {
  if (!('startViewTransition' in document)) return
  useRouter().beforeEach((to) => { to.meta.pageTransition = false })
})
