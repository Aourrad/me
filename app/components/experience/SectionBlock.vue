<script setup lang="ts">
import SplitType from 'split-type'

/**
 * Bloc de section réutilisable (mappable 1:1 sur un bloc CMS).
 * Le titre est révélé caractère par caractère à l'entrée dans le viewport.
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
}>(), { align: 'l' })

const titleEl = ref<HTMLElement | null>(null)

onMounted(() => {
  if (!titleEl.value) return
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  // Découpe en lignes + mots : les lignes (overflow hidden en CSS) masquent les
  // mots qui montent depuis le bas → reveal « rideau ». Sortie inverse au départ.
  const split = new SplitType(titleEl.value, { types: 'lines,words' })
  const words = split.words ?? []
  if (reduce) { words.forEach(w => (w.style.opacity = '1')); return }

  // Titre déjà à l'écran (rendu SSR) : le masquer le ferait clignoter → son
  // premier reveal est une translation seule.
  const r = titleEl.value.getBoundingClientRect()
  let onScreen = r.top < innerHeight && r.bottom > 0
  if (!onScreen) words.forEach(w => (w.style.opacity = '0'))
  const animate = (out: boolean) => {
    const shift = !out && onScreen
    onScreen = false
    words.forEach((w, i) =>
      w.animate(
        shift
          ? [{ transform: 'translateY(16px)' }, { transform: 'translateY(0)' }]
          : out
          ? [{ transform: 'translateY(0)', opacity: 1 }, { transform: 'translateY(-45%)', opacity: 0 }]
          : [{ transform: 'translateY(110%)', opacity: 0 }, { transform: 'translateY(0)', opacity: 1 }],
        {
          duration: out ? 380 : 700,
          delay: i * (out ? 20 : 55),
          easing: out ? 'cubic-bezier(.4,0,1,1)' : 'cubic-bezier(.16,1,.3,1)',
          // `both` : sinon le mot reste à 0 puis saute à +16px à la fin de son délai.
          fill: shift ? 'both' : 'forwards',
        },
      ),
    )
  }

  let shown = false
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { if (!shown) { shown = true; animate(false) } }
      // Sortie uniquement quand le titre quitte le viewport par le haut
      else if (shown && e.boundingClientRect.top < 0) { shown = false; animate(true) }
    })
  }, { threshold: 0.35 })
  io.observe(titleEl.value)
  onBeforeUnmount(() => io.disconnect())
})
</script>

<template>
  <section :id="id" class="sec" :class="[`al-${align}`, { inv: invert }]">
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
/* Halo cyan du titre retiré sur fond clair (rendu additif peu lisible) */
.sec.inv .title::before { display: none; }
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
  position: relative; transition: transform .5s cubic-bezier(.16, 1, .3, 1);
}
/* Halo composité : seul l'opacity s'anime (GPU) — pas de repaint par frame
   comme le ferait une transition de text-shadow, qui étranglait les particules.
   Même durée + même courbe que le lift → les deux mouvements avancent à l'unisson. */
.title::before {
  content: ""; position: absolute; inset: -14% -8%; z-index: -1; pointer-events: none;
  background: radial-gradient(58% 120% at 50% 50%, rgba(0,229,199,.16), rgba(108,75,255,.07) 45%, transparent 72%);
  opacity: 0; transition: opacity .5s cubic-bezier(.16, 1, .3, 1);
}
.title:hover { transform: translateY(-5px); }
.title:hover::before { opacity: 1; }
/* Masque de reveal : chaque ligne coupe ce qui déborde ; le petit padding/marge
   négatif évite de rogner les jambages (g, y…) avec la line-height serrée. */
.title :deep(.line) { overflow: hidden; padding-bottom: .08em; margin-bottom: -.08em; }
.title :deep(.word) { display: inline-block; will-change: transform; }
/* Pré-promotion dès l'entrée dans la section : le calque existe avant le survol
   du titre → plus de micro-accroc à la première montée. */
.sec:hover .title { will-change: transform; }
.al-c .title { margin-left: auto; margin-right: auto; }
.al-r .title { margin-left: auto; }
@media (prefers-reduced-motion: reduce) {
  .title { transition: none; }
  .title:hover { transform: none; }
}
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
