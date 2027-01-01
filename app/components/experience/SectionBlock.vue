<script setup lang="ts">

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
  /** Accroche, entre le titre et le chapô. */
  tagline?: string
  lead?: string
  align?: 'l' | 'r' | 'c'
  /** Rend le contenu dans un panneau clair (rythme de contraste, B4) */
  invert?: boolean
  /** Couleur adoptée par le curseur custom au survol du panneau (.sec-inner) */
  cursorColor?: string
  /** Position `s` (espace sections) à partir de laquelle le texte se pose. */
  revealAt?: number
  /** Scène défilée : la section s'allonge et son contenu reste à l'écran. */
  pin?: boolean
  /** `h1` pour le titre de la page, sans changer son apparence. */
  heading?: 'h1' | 'h2'
}>(), { align: 'l', revealAt: 0, pin: false, heading: 'h2' })

// Épinglée seulement une fois montée : sans scripts, rien ne ferait avancer la scène.
const mounted = ref(false)
onMounted(() => { mounted.value = true })

const titleEl = ref<HTMLElement | null>(null)
const { anim, entered, shown } = useTitleReveal(titleEl, props.revealAt)
</script>

<template>
  <section :id="id" class="sec" :class="[`al-${align}`, { inv: invert, pin: pin && mounted, anim, entered, shown }]">
    <div class="sec-inner" :data-cursor-color="invert ? cursorColor : undefined">
      <div v-if="kicker" class="kicker mono">{{ kicker }}</div>
      <component :is="heading" ref="titleEl" class="title">{{ title }}</component>
      <p v-if="tagline" class="tagline">{{ tagline }}</p>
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
@media (min-width: 1024px) and (min-height: 600px) and (prefers-reduced-motion: no-preference) {
  .sec.pin { display: block; height: 300vh; height: 300svh; padding-block: 0; }
  .sec.pin .sec-inner {
    display: flex; flex-direction: column; position: sticky; top: 0; height: 100vh; height: 100svh;
    padding: clamp(76px, 12vh, 112px) 0 clamp(16px, 4vh, 55px);
  }
}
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
  position: relative;
}
/* Voile plus léger que celui du chapô : -1 le place sous tous les textes de .sec. */
.sec:not(.inv) :is(.title, .tagline)::before {
  --veil: color-mix(in srgb, var(--bg) 62%, transparent);
  content: ""; position: absolute; inset: 0; z-index: -1; background: var(--veil); box-shadow: 0 0 30px 14px var(--veil);
}
.sec.anim .title::before { transition: opacity var(--dur-slow) var(--ease-out); }
.sec.anim:not(.shown) .title::before { opacity: 0; } /* pas de voile sans texte */
/* Masque de reveal : chaque ligne coupe ce qui déborde ; le petit padding/marge
   négatif évite de rogner les jambages (g, y…) avec la line-height serrée. */
.title :deep(.line) { overflow: hidden; padding-bottom: .08em; margin-bottom: -.08em; }
.title :deep(.word) { display: inline-block; }
.sec.anim :deep([data-enter]) {
  transition: opacity var(--dur-slow) var(--ease-out), translate var(--dur-slow) var(--ease-out);
  transition-delay: calc(var(--i, 0) * var(--stagger-cards));
}
.sec.anim:not(.entered) :deep([data-enter]) { opacity: 0; translate: 0 16px; }
.al-c .title { margin-left: auto; margin-right: auto; }
.al-r .title { margin-left: auto; }
.tagline {
  position: relative; width: fit-content;
  margin-top: var(--f4); max-width: 24ch; line-height: 1.2; color: var(--ink);
  font-family: "Space Grotesk", sans-serif; font-weight: 500; letter-spacing: -.02em; font-size: clamp(22px, 2.9vw, 36px);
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
