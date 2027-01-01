import { isNavigationFailure } from 'vue-router'
import { homeReturn, readOrigin } from '~/utils/homeOrigin'

/** Retour par « ← Accueil » : la page se place elle-même, le routeur ne remonte pas en haut. */
export default defineNuxtPlugin(() => {
  const router = useRouter()
  router.beforeEach((to) => {
    homeReturn.active = homeReturn.asked && to.path === '/' && !to.hash && !!readOrigin()
    if (homeReturn.active) to.meta.scrollToTop = false
  })
  // Aussi après un refus ; une navigation remplacée par la suivante (8) lui laisse la demande.
  router.afterEach((_to, _from, failure) => { if (!isNavigationFailure(failure, 8)) homeReturn.asked = false })
})
