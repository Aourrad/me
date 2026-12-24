<script setup lang="ts">
import SplitType from 'split-type'
import type { Ref } from 'vue'
import { AMPLITUDE, DURATION, EASING, STAGGER } from '~/utils/motion'

/**
 * Bloc de section réutilisable (mappable 1:1 sur un bloc CMS).
 * Le titre est révélé ligne par ligne quand la forme de la section est posée (`revealAt`).
 * Les enfants `[data-enter]` du slot entrent ensuite en cascade (`--i`).
 * align : 'l' | 'r' | 'c'. kicker : label mono en capitales.
 */
const props = withDefaults(defineProps<{
  id: string
  kicker?: string
  title: string
  lead?: string
  align?: 'l' | 'r' | 'c'
  /** Rend le contenu dans un panneau clair (rythme de contraste, B4) */
  invert?: boolean
  /** Couleur adoptée par le curseur custom au survol du panneau (.sec-inner) */
  cursorColor?: string
  /** Position `s` (espace sections) à partir de laquelle le texte se pose. */
  revealAt?: number
}>(), { align: 'l', revealAt: 0 })

const titleEl = ref<HTMLElement | null>(null)
const anim = ref(false)
const shown = ref(false)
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
  if (!onScreen || sectionS.value < props.revealAt) paint()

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
    const want = !above && sectionS.value >= props.revealAt - (shown.value ? 0.05 : 0)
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
  ro.observe(el.parentElement!.closest('section')!)
  if (document.fonts.status !== 'loaded') document.fonts.ready.then(recut)
  update()

  onBeforeUnmount(() => { io.disconnect(); ro.disconnect(); stop(); split?.revert() })
})
</script>

<template>
  <section :id="id" class="sec" :class="[`al-${align}`, { inv: invert, anim, shown }]">
    <div class="sec-inner" :data-cursor-color="invert ? cursorColor : undefined">
      <div v-if="kicker" class="kicker mono">{{ kicker }}</div>
      <h2 ref="titleEl" class="title">{{ title }}</h2>
      <p v-if="lead" class="lead">{{ lead }}</p>
      <slot />
    </div>
  </section>
</template>

<style scoped>
.sec {
  min-height: 100vh; min-height: 100svh; display: flex; flex-direction: column; justify-content: center;
  padding: var(--f6) var(--gutter); position: relative; z-index: 10;
}
.al-r { align-items: flex-end; text-align: right; }
.al-c { align-items: center; text-align: center; }
/* Par défaut le wrapper est transparent (display:contents → aucun impact layout).
   En mode inversé (B4), il devient un panneau clair opaque : temps fort de
   contraste, texte sombre, zéro border-radius. Le canvas reste visible autour. */
.sec-inner { display: contents; }
.sec.inv .sec-inner {
  /* Carte « temps fort » qui SUIT le thème (pas d'inversion de couleur) :
     - thème sombre → panneau sombre + texte clair
     - thème clair  → panneau clair + texte sombre
     Elle se distingue par l'élévation (ombre), l'aurora et le bord teinté.
     Les --panel-* sont héritées jusqu'au contenu slotté (.trust dans index.vue). */
  --panel-ink: #EAF0F5;
  --panel-lead: #C3CCDE;
  --panel-trust: #AEB6C6;
  --panel-trust-d: #97A2B8;
  --panel-accent: #9B84FF;
  --panel-base: linear-gradient(180deg, rgba(12, 17, 30, .92), rgba(18, 25, 44, .92));
  --panel-border: rgba(0, 229, 199, .18);
  --panel-shadow: 0 30px 90px rgba(0, 0, 0, .5);
  display: block; position: relative; overflow: hidden; color: var(--panel-ink);
  background: transparent;
  -webkit-backdrop-filter: blur(7px); backdrop-filter: blur(7px); /* verre dépoli */
  /* Pleine largeur de contenu, comme les autres sections */
  padding: var(--f6); width: 100%;
  border: 1px solid var(--panel-border);
  box-shadow: var(--panel-shadow);
  transition: color .4s ease, border-color .4s ease, box-shadow .4s ease;
}
/* Thème clair : carte CLAIRE givrée élevée (texte sombre) — elle suit la page.
   Seules les variables changent. */
:root[data-theme="light"] .sec.inv .sec-inner {
  --panel-ink: #0A0E1A;
  --panel-lead: #2C3550;
  --panel-trust: #3A4560;
  --panel-trust-d: #55607A;
  --panel-accent: var(--iris);
  --panel-base: linear-gradient(180deg, rgba(255, 255, 255, .9), rgba(235, 240, 247, .9));
  --panel-border: rgba(108, 75, 255, .20);
  --panel-shadow: 0 34px 80px rgba(30, 42, 70, .16), inset 0 1px 0 rgba(255, 255, 255, .6);
}
/* Fond aurora : radials communs + base linéaire thémée (--panel-base). */
.sec.inv .sec-inner::after {
  content: ""; position: absolute; inset: 0; z-index: -1; pointer-events: none;
  transition: opacity .5s ease, background .4s ease;
  background:
    radial-gradient(62% 84% at 12% 16%, rgba(0, 229, 199, .22), transparent 60%),
    radial-gradient(54% 72% at 90% 12%, rgba(108, 75, 255, .20), transparent 62%),
    radial-gradient(60% 80% at 80% 94%, rgba(18, 184, 255, .18), transparent 62%),
    radial-gradient(48% 62% at 18% 96%, rgba(255, 179, 71, .16), transparent 60%),
    var(--panel-base);
}
.sec.inv .sec-inner:hover::after { opacity: .88; }
/* Contenu au-dessus du calque de fond */
.sec.inv .sec-inner > * { position: relative; z-index: 1; }
/* Filet lumineux supérieur (détail moderne, non arrondi) */
.sec.inv .sec-inner::before {
  content: ""; position: absolute; top: 0; left: 0; right: 0; height: 1px; z-index: 2;
  background: linear-gradient(90deg, transparent, rgba(0, 229, 199, .7), rgba(108, 75, 255, .7), transparent);
}
.sec.inv .kicker { color: var(--panel-accent); }
.sec.inv .kicker::before { background: var(--panel-accent); }
.sec.inv .lead { color: var(--panel-lead); }
.kicker {
  display: inline-flex; align-items: center; gap: 14px; font-size: 12px;
  letter-spacing: .32em; text-transform: uppercase; color: var(--iris-soft); margin-bottom: var(--f4);
}
.kicker::before { content: ""; width: 34px; height: 1px; background: var(--prime-2); }
.al-c .kicker { margin-left: auto; margin-right: auto; }
.al-r .kicker { margin-left: auto; }
.title {
  font-family: "Space Grotesk", sans-serif; font-weight: 600; letter-spacing: -.03em;
  line-height: 1.04; font-size: clamp(34px, 5.5vw, 64px); max-width: 16ch;
  position: relative; z-index: 1; /* au-dessus du voile du chapô */
}
/* Masque de reveal : chaque ligne coupe ce qui déborde ; le petit padding/marge
   négatif évite de rogner les jambages (g, y…) avec la line-height serrée. */
.title :deep(.line) { overflow: hidden; padding-bottom: .08em; margin-bottom: -.08em; }
.title :deep(.word) { display: inline-block; }
.sec.anim :deep([data-enter]) {
  transition: opacity var(--dur-slow) var(--ease-out), translate var(--dur-slow) var(--ease-out);
  transition-delay: calc(var(--i, 0) * 75ms);
}
.sec.anim:not(.shown) :deep([data-enter]) { opacity: 0; translate: 0 16px; }
.al-c .title { margin-left: auto; margin-right: auto; }
.al-r .title { margin-left: auto; }
.lead {
  margin-top: var(--f4); font-size: clamp(16px, 1.4vw, 20px); color: var(--muted);
  max-width: 56ch; line-height: 1.618;
  /* Voile de lisibilité : fond translucide à bords flous (thémé) qui détache le
     texte des particules. Statique → aucun repaint par frame. */
  background: color-mix(in srgb, var(--bg) 78%, transparent); box-shadow: 0 0 36px 18px color-mix(in srgb, var(--bg) 78%, transparent);
}
/* Dans le panneau inversé, le fond est déjà le panneau : pas de voile. */
.sec.inv .lead { background: none; box-shadow: none; }
.al-c .lead { margin-left: auto; margin-right: auto; }
.al-r .lead { margin-left: auto; }
/* La gouttière est déjà fluide via --pad-x ; on resserre juste le lead en dessous */
@media (max-width: 760px) {
  /* Panneau inversé : marges internes réduites pour garder la largeur utile. */
  .sec.inv .sec-inner { padding: var(--f5) var(--f4); }
  .lead { max-width: 42ch; }
  .title { max-width: 20ch; }
}
</style>
