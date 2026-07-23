<script setup lang="ts">
import { createPhysicsPlayground, type PhysicsHandle } from '~/composables/usePhysicsPlayground'

/**
 * Section « Atelier » : bac à sable physique (D3). Le texte est rendu en SSR
 * (SEO) ; seul le moteur Rapier (WASM) est chargé côté client, en import lazy,
 * uniquement quand la section entre dans le viewport. Désactivé en
 * prefers-reduced-motion (fallback statique), drag réservé au pointeur fin.
 */
const root = ref<HTMLElement | null>(null)
const canvas = ref<HTMLCanvasElement | null>(null)
const reduced = ref(false)
let handle: PhysicsHandle | null = null
let started = false

onMounted(() => {
  reduced.value = matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reduced.value || !root.value) return
  const coarse = matchMedia('(pointer:coarse)').matches

  const io = new IntersectionObserver(async (es) => {
    if (!es[0]?.isIntersecting || started) return
    started = true
    io.disconnect()
    const RAPIER = await import('@dimforge/rapier3d-compat')
    await RAPIER.init()
    if (!canvas.value) return
    handle = createPhysicsPlayground(RAPIER, canvas.value, { count: coarse ? 4 : 7, enableDrag: !coarse })
  }, { threshold: 0.2 })
  io.observe(root.value)
  onBeforeUnmount(() => io.disconnect())
})

onBeforeUnmount(() => handle?.dispose())
</script>

<template>
  <section id="lab" ref="root" class="lab">
    <div class="lab-copy">
      <div class="kicker mono">ATELIER · INTERACTIF</div>
      <h2 class="lab-title">Assemblez les modules.</h2>
      <p class="lab-lead">
        Chaque brique est un composant. Saisissez-les, lancez-les — la matière
        obéit à la physique, comme vos systèmes obéissent à l'architecture.
      </p>
    </div>
    <div class="lab-stage">
      <canvas v-if="!reduced" ref="canvas" class="lab-canvas" aria-hidden="true" />
      <!-- Fallback statique en reduced-motion : trois modules figés -->
      <div v-else class="lab-static" aria-hidden="true"><span /><span /><span /></div>
    </div>
  </section>
</template>

<style scoped>
.lab {
  min-height: 100vh; min-height: 100svh; display: grid; grid-template-columns: 1fr 1.15fr;
  align-items: center; gap: var(--f6); padding: var(--f6) var(--pad-x); position: relative; z-index: 10;
}
.kicker {
  display: inline-flex; align-items: center; gap: 14px; font-size: 12px;
  letter-spacing: .32em; text-transform: uppercase; color: var(--iris-soft); margin-bottom: var(--f4);
}
.kicker::before { content: ""; width: 34px; height: 1px; background: var(--prime-2); }
.lab-title {
  font-family: "Space Grotesk", sans-serif; font-weight: 600; letter-spacing: -.03em;
  line-height: 1.04; font-size: clamp(30px, 4.5vw, 56px); max-width: 14ch;
}
.lab-lead {
  margin-top: var(--f4); font-size: clamp(16px, 1.4vw, 20px); color: #BFC6D6;
  max-width: 46ch; line-height: 1.618;
}
.lab-stage {
  position: relative; height: 62vh; border: 1px solid var(--line); overflow: hidden;
  background: radial-gradient(80% 90% at 50% 100%, rgba(0,229,199,.05), transparent 70%), #04060C;
}
.lab-canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; cursor: grab; }
.lab-canvas:active { cursor: grabbing; }
/* Fallback statique : trois carrés empilés (zéro border-radius) */
.lab-static { position: absolute; inset: 0; display: flex; align-items: flex-end; justify-content: center; gap: 12px; padding: var(--f6); }
.lab-static span { width: 54px; height: 54px; border: 1px solid var(--prime); background: rgba(0,229,199,.08); }
.lab-static span:nth-child(2) { height: 78px; border-color: var(--iris-soft); background: rgba(108,75,255,.08); }
.lab-static span:nth-child(3) { height: 40px; border-color: var(--prime-2); background: rgba(18,184,255,.08); }
@media (max-width: 860px) {
  .lab { grid-template-columns: 1fr; gap: var(--f5); }
  .lab-stage { height: 46vh; }
}
</style>
