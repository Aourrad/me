<script lang="ts">
/** Motif de démarrage : une seule fois par chargement de l'onglet. */
let started = false
// Points répartis à l'angle d'or, comme la sphère du moteur.
const DOTS = Array.from({ length: 16 }, (_, i) => {
  const a = i * 2.399963, r = 30 + (i * 7) % 18
  return { '--x': `${(Math.cos(a) * r).toFixed(1)}vmin`, '--y': `${(Math.sin(a) * r).toFixed(1)}vmin`, '--c': `var(--${['prime', 'prime-2', 'iris'][i % 3]})` }
})
</script>

<script setup lang="ts">
import type { ExperienceHandle } from '~/composables/useExperience'

/**
 * Monte le moteur WebGL. La progression de scroll est fournie par le parent
 * (via la prop `progress`, un ref réactif alimenté par Lenis dans la page).
 * Ce composant est destiné à être enveloppé dans <ClientOnly>.
 */
// `shift` : décalage horizontal de la scène (fraction de largeur), lissé par le moteur.
const props = defineProps<{ progress: number, shift?: number, links?: number }>()

const canvas = ref<HTMLCanvasElement | null>(null)
const fps = ref(0)
// HUD FPS visible seulement avec ?debug (voir useDebugFlag)
const debug = useDebugFlag()
// Thème partagé : le moteur adapte blending / couleurs / brouillard.
const { theme } = useTheme()
let handle: ExperienceHandle | null = null
let gone = false

const waiting = ref(false)
let timers: ReturnType<typeof setTimeout>[] = []
function settle() {
  timers.forEach(clearTimeout)
  waiting.value = false
}

// Inscrits dans le setup : après un `await`, Vue ne les rattacherait plus au composant.
watch(() => props.shift ?? 0, (x) => handle?.setShift(x))
watch(() => props.links ?? 0, (x) => handle?.setLinks(x))
// Bascule sombre ↔ clair pilotée par l'état de thème.
watch(theme, (t) => handle?.setTheme(t))
// Relaye la position souris écran au moteur
const onMove = (e: PointerEvent) => handle?.setMouseScreen(e.clientX, e.clientY)

onMounted(async () => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!started && !reduce) timers = [setTimeout(() => { waiting.value = true }, 150), setTimeout(settle, 3000)]
  started = true
  // Sans WebGL : la page se suffit, on ne crée pas le moteur (three journaliserait une erreur).
  const probe = document.createElement('canvas').getContext('webgl2')
  probe?.getExtension('WEBGL_lose_context')?.loseContext() // contexte jetable : libéré tout de suite
  if (!probe) return settle()
  // three hors du chargement initial : le texte s'affiche et s'hydrate sans l'attendre.
  try {
    const { createExperience } = await import('~/composables/useExperience')
    if (gone || !canvas.value) return
    performance.mark('scene-module')
    // Le moteur lit la progression via un getter → toujours la valeur courante
    // de la prop réactive, sans coupler le moteur à Vue.
    handle = createExperience(canvas.value, () => props.progress, {
      reducedMotion: reduce,
      theme: theme.value,
      onFps: (v) => { fps.value = v },
      onReady: () => { performance.mark('scene-frame'); settle() },
    })
    performance.mark('scene-context')
  }
  catch (e) {
    console.warn('Scène 3D indisponible', e) // la page se suffit
    return settle()
  }
  handle.setShift(props.shift ?? 0)
  handle.setLinks(props.links ?? 0)
  window.addEventListener('pointermove', onMove)
})

onBeforeUnmount(() => {
  gone = true
  settle()
  window.removeEventListener('pointermove', onMove)
  handle?.dispose()
})
</script>

<template>
  <canvas ref="canvas" class="gl" aria-hidden="true" />
  <Transition name="motif">
    <div v-if="waiting" class="motif" aria-hidden="true" :style="{ left: `${50 + (shift ?? 0) * 100}%` }">
      <i v-for="(dot, i) in DOTS" :key="i" :style="dot" />
    </div>
  </Transition>
  <!-- HUD debug : FPS mesuré dans la boucle du moteur (visible avec ?debug).
       Téléporté : le calque sticky l'enfermerait sous les sections. -->
  <Teleport to="body">
    <div v-if="debug" class="hud-fps mono" aria-hidden="true">{{ fps }} FPS</div>
  </Teleport>
</template>

<style scoped>
/* Remplit .gl-layer (index.vue), qui porte le sticky. */
.gl {
  width: 100vw;
  height: 100%;
  display: block;
}
/* Sous les sections (.gl-layer) : ne couvre ni texte ni bouton. Composé hors du fil principal. */
.motif { position: absolute; top: 50%; pointer-events: none; }
.motif i {
  position: absolute; width: 3px; height: 3px; border-radius: 50%; background: var(--c);
  animation: gather 2.8s cubic-bezier(.16, 1, .3, 1) both;
}
.motif-leave-active { transition: opacity .2s ease; }
.motif-leave-to { opacity: 0; }
@keyframes gather {
  from { opacity: 0; transform: translate(var(--x), var(--y)); }
  20% { opacity: .8; }
  to { opacity: .8; transform: translate(calc(var(--x) * .6), calc(var(--y) * .6)); }
}
.hud-fps {
  position: fixed;
  right: var(--f4);
  bottom: var(--f4);
  z-index: 41;
  font-size: 12px;
  letter-spacing: .1em;
  color: var(--ink-dim);
  pointer-events: none;
  user-select: none;
}
</style>
