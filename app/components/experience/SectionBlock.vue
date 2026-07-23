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
}>(), { align: 'l' })

const titleEl = ref<HTMLElement | null>(null)

onMounted(() => {
  if (!titleEl.value) return
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  const split = new SplitType(titleEl.value, { types: 'chars' })
  const chars = split.chars ?? []
  if (reduce) { chars.forEach(c => (c.style.opacity = '1')); return }

  const io = new IntersectionObserver((entries, obs) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return
      chars.forEach((c, i) => {
        c.style.display = 'inline-block'
        c.animate(
          [{ transform: 'translateY(1.1em)', opacity: 0 }, { transform: 'translateY(0)', opacity: 1 }],
          { duration: 620, delay: i * 16, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'forwards' },
        )
      })
      obs.disconnect()
    })
  }, { threshold: 0.4 })
  io.observe(titleEl.value)
  onBeforeUnmount(() => io.disconnect())
})
</script>

<template>
  <section :id="id" class="sec" :class="`al-${align}`">
    <div v-if="kicker" class="kicker mono">{{ kicker }}</div>
    <h2 ref="titleEl" class="title">{{ title }}</h2>
    <p v-if="lead" class="lead">{{ lead }}</p>
    <slot />
  </section>
</template>

<style scoped>
.sec {
  min-height: 100vh; min-height: 100svh; display: flex; flex-direction: column; justify-content: center;
  padding: var(--f6) var(--pad-x); position: relative; z-index: 10;
}
.al-r { align-items: flex-end; text-align: right; }
.al-c { align-items: center; text-align: center; }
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
  margin-top: var(--f4); font-size: clamp(16px, 1.4vw, 20px); color: #BFC6D6;
  max-width: 56ch; line-height: 1.618;
}
.al-c .lead { margin-left: auto; margin-right: auto; }
.al-r .lead { margin-left: auto; }
/* La gouttière est déjà fluide via --pad-x ; on resserre juste le lead en dessous */
@media (max-width: 760px) {
  .lead { max-width: 42ch; }
  .title { max-width: 20ch; }
}
</style>
