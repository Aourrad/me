import { homeReturn, readOrigin, writeOrigin, type HomeOrigin } from '~/utils/homeOrigin'

/** Mémorise l'endroit de l'accueil quitté et y ramène au retour par « ← Accueil ». `ids` : sections dans l'ordre. */
export function useHomeOrigin(ids: string[]) {
  let clicked: Element | null = null
  let held: HomeOrigin | null = null
  let placed = 0

  /** Relatif au contenu : un décalage de transition ne fausse pas la mesure. Section collante : son conteneur. */
  function box(id: string) {
    const el = document.getElementById(id)
    if (!el) return null
    const r = (el.closest('.hold') ?? el).getBoundingClientRect()
    return { top: r.top - document.querySelector('.content')!.getBoundingClientRect().top, height: r.height || 1 }
  }

  function describe(el: Element | null | undefined) {
    // Lien d'une fenêtre : elle s'est refermée et a rendu le focus au bouton qui l'avait ouverte.
    const sheet = el?.closest('dialog')
    const link = sheet ? document.activeElement : el
    // Un ancien clic, hors de l'écran au départ, n'est pas le lien suivi.
    const r = link?.getBoundingClientRect()
    if (!r || !sheet && (r.bottom < 0 || r.top > innerHeight)) return null
    const sel = link?.id ? `#${CSS.escape(link.id)}` : link?.matches('a[href]') ? `a[href="${CSS.escape(link.getAttribute('href')!)}"]` : ''
    return sel ? { sel, n: [...document.querySelectorAll(sel)].indexOf(link!) } : null
  }

  function save() {
    const middle = scrollY + innerHeight / 2
    const section = ids.findLast(id => (box(id)?.top ?? Infinity) <= middle) ?? ids[0]!
    const b = box(section)
    writeOrigin(b && { section, ratio: (scrollY - b.top) / b.height, trigger: describe(clicked) })
  }

  const trigger = () => held?.trigger ? document.querySelectorAll<HTMLElement>(held.trigger.sel)[held.trigger.n] : undefined
  const release = () => { held = null }

  /** Rappelée à chaque mesure de la page : épinglage et polices changent les hauteurs après le montage. */
  function place(first = false) {
    if (!held) return
    if (!first && Math.abs(scrollY - placed) > 2) return release()
    const b = box(held.section)
    scrollTo({ top: b ? b.top + held.ratio * b.height : 0, behavior: 'instant' })
    const el = trigger()
    const r = el?.getClientRects().length ? el.getBoundingClientRect() : null
    if (r && (r.bottom < 0 || r.top > innerHeight)) el!.scrollIntoView({ block: 'center', behavior: 'instant' })
    placed = scrollY
  }

  function focus() {
    if (!held) return
    const section = document.getElementById(held.section)
    const before = document.activeElement
    if (before !== document.body && before !== section) return
    trigger()?.focus({ preventScroll: true })
    if (document.activeElement !== before) return
    if (section && before !== section) {
      section.tabIndex = -1
      section.focus({ preventScroll: true })
    }
    // Lien encore masqué : la scène épinglée n'a pas fini de choisir sa fiche. Jusqu'à `release`.
    if (trigger()) requestAnimationFrame(focus)
  }

  /** À appeler au montage, une fois la page mesurée. */
  function restore() {
    held = homeReturn.active ? readOrigin() : null
    homeReturn.active = false
    writeOrigin(null)
    if (!held) return
    place(true)
    // Deux images : la scène épinglée a choisi la carte à montrer. Le délai part de là, le montage peut être long.
    requestAnimationFrame(() => requestAnimationFrame(() => { focus(); setTimeout(release, 1500) }))
  }

  const onClick = (e: Event) => { clicked = (e.target as Element).closest?.('a, button') ?? null }
  const ACTIONS = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const
  onMounted(() => {
    addEventListener('click', onClick, true)
    ACTIONS.forEach(a => addEventListener(a, release, { passive: true }))
  })
  onBeforeUnmount(() => {
    release()
    removeEventListener('click', onClick, true)
    ACTIONS.forEach(a => removeEventListener(a, release))
  })
  onBeforeRouteLeave(save)
  return { place, restore }
}
