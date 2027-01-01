import SplitType from 'split-type'
import type { Ref } from 'vue'
import { AMPLITUDE, DURATION, EASING, STAGGER } from '../utils/motion'

/**
 * Reveal d'un titre par lignes quand la position `s` de la page atteint `revealAt`,
 * sortie par le haut comme par le bas, recoupe au redimensionnement.
 */
export function useTitleReveal(titleEl: Ref<HTMLElement | null>, revealAt: number) {
  const anim = ref(false)
  // Les contenus `[data-enter]` entrent une fois : seul le titre ressort.
  const entered = ref(false)
  const shown = ref(false) // titre visible en ce moment
  // Espace « sections » fourni par la page (une seule source, pas d'écouteur par bloc).
  const sectionS = inject<Ref<number>>('sectionS', ref(Number.MAX_SAFE_INTEGER))

  onMounted(() => {
    const el = titleEl.value
    // Mouvement réduit : titres statiques, sans découpe.
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    anim.value = true

    let split: SplitType | null = null
    const cut = () => {
      split?.revert()
      split = new SplitType(el, { types: 'lines,words' })
    }
    const paint = () => split?.words?.forEach(w => (w.style.opacity = shown.value ? '1' : '0'))

    // Titre déjà à l'écran (rendu SSR) : le masquer le ferait clignoter → son
    // premier reveal est une translation seule.
    const r = el.getBoundingClientRect()
    let onScreen = r.top < innerHeight && r.bottom > 0
    let above = false
    cut()
    if (!onScreen || sectionS.value < revealAt) paint()

    // Reveal par lignes : 16 px, 65 ms entre lignes ; sortie vers le haut ou le bas.
    const animate = (out: boolean, dir: number) => {
      const move = !out && onScreen
      onScreen = false
      split?.lines?.forEach((line, i) => line.querySelectorAll<HTMLElement>('.word').forEach((w) => {
        w.getAnimations().forEach(a => a.cancel())
        w.style.opacity = out ? '0' : '1'
        const off = { transform: `translateY(${dir * AMPLITUDE.text}px)`, ...(move ? {} : { opacity: 0 }) }
        const on = { transform: 'translateY(0)', ...(move ? {} : { opacity: 1 }) }
        w.animate(out ? [on, off] : [off, on], {
          duration: (out ? DURATION.normal : 0.7) * 1000,
          delay: i * STAGGER.lines * 1000,
          easing: out ? EASING.in : EASING.out,
          fill: 'backwards',
        })
      }))
    }

    const update = () => {
      if (sectionS.value >= revealAt) entered.value = true
      const want = !above && sectionS.value >= revealAt - (shown.value ? 0.05 : 0)
      if (want === shown.value) return
      shown.value = want
      animate(!want, want ? 1 : above ? -1 : 1)
    }
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      above = e.intersectionRatio < 0.35 && e.boundingClientRect.top < 0
      update()
    }), { threshold: [0, 0.35] })
    io.observe(el)
    const stop = watch(sectionS, update)

    // Recoupe quand la largeur change (rotation) ou quand les polices arrivent.
    let width = el.clientWidth
    const recut = () => { cut(); paint() }
    const ro = new ResizeObserver(() => { if (el.clientWidth !== width) { width = el.clientWidth; recut() } })
    ro.observe(el.closest('section')!)
    if (document.fonts.status !== 'loaded') document.fonts.ready.then(recut)
    update()

    onBeforeUnmount(() => { io.disconnect(); ro.disconnect(); stop(); split?.revert() })
  })

  return { anim, entered, shown }
}
