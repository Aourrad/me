export type Theme = 'dark' | 'light'

/**
 * État de thème partagé (sombre par défaut / clair).
 *
 * - Persistance SSR-safe via cookie : lu au rendu serveur → l'attribut
 *   `[data-theme]` est déjà correct dans le HTML au retour de l'utilisateur.
 * - Au tout premier passage (aucun cookie), un petit script inline (voir
 *   `nuxt.config.ts`, `app.head.script`) applique la préférence système AVANT
 *   le paint pour éviter tout flash ; le layout récupère cette valeur à
 *   l'hydratation et la persiste.
 *
 * Ce composable ne fait QUE porter l'état + la persistance (aucun effet de bord
 * `useHead`/`onMounted` ici) pour rester appelable depuis n'importe quel
 * composant. L'application de l'attribut sur `<html>` est faite une seule fois
 * dans le layout par défaut.
 */
export function useTheme() {
  const cookie = useCookie<Theme>('epure-theme', {
    default: () => 'dark',
    maxAge: 60 * 60 * 24 * 365,
    sameSite: 'lax',
    path: '/',
  })
  const theme = useState<Theme>('theme', () => cookie.value)

  const persist = (t: Theme) => {
    cookie.value = t
    if (import.meta.client) {
      try { localStorage.setItem('epure-theme', t) } catch { /* stockage indisponible */ }
    }
  }

  const setTheme = (t: Theme) => { theme.value = t; persist(t) }
  // Fondu unique de toute la page (canvas compris) par la View Transition.
  const toggle = () => {
    const next: Theme = theme.value === 'dark' ? 'light' : 'dark'
    const apply = async () => {
      setTheme(next)
      // Posé tout de suite : la capture « après » ne doit pas attendre useHead.
      document.documentElement.dataset.theme = next
      await nextTick()
    }
    if (document.startViewTransition) document.startViewTransition(apply)
    else void apply()
  }

  return { theme, cookie, persist, setTheme, toggle }
}
