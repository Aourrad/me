<script setup lang="ts">
import { createExperience, type ExperienceHandle } from '~/composables/useExperience'

/**
 * Monte le moteur WebGL. La progression de scroll est fournie par le parent
 * (via la prop `progress`, un ref réactif alimenté par Lenis dans la page).
 * Ce composant est destiné à être enveloppé dans <ClientOnly>.
 */
// `shift` : décalage horizontal de la scène (fraction de largeur), lissé par le moteur.
const props = defineProps<{ progress: number, shift?: number }>()

const canvas = ref<HTMLCanvasElement | null>(null)
const fps = ref(0)
// HUD FPS visible seulement avec ?debug (voir useDebugFlag)
const debug = useDebugFlag()
// Thème partagé : le moteur adapte blending / couleurs / brouillard.
const { theme } = useTheme()
let handle: ExperienceHandle | null = null

onMounted(() => {
  if (!canvas.value) return
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  // Le moteur lit la progression via un getter → toujours la valeur courante
  // de la prop réactive, sans coupler le moteur à Vue.
  handle = createExperience(canvas.value, () => props.progress, {
    reducedMotion: reduce,
    theme: theme.value,
    onFps: (v) => { fps.value = v },
  })

  watch(() => props.shift ?? 0, (x) => handle?.setShift(x), { immediate: true })

  // Bascule sombre ↔ clair pilotée par l'état de thème.
  watch(theme, (t) => handle?.setTheme(t))

  // Relaye la position souris écran au moteur (neurones réactifs)
  const onMove = (e: PointerEvent) => handle?.setMouseScreen(e.clientX, e.clientY)
  window.addEventListener('pointermove', onMove)
  onBeforeUnmount(() => window.removeEventListener('pointermove', onMove))
})

onBeforeUnmount(() => handle?.dispose())
</script>

<template>
  <canvas ref="canvas" class="gl" aria-hidden="true" />
  <!-- HUD debug : FPS mesuré dans la boucle du moteur (visible avec ?debug) -->
  <div v-if="debug" class="hud-fps mono" aria-hidden="true">{{ fps }} FPS</div>
</template>

<style scoped>
/* Calque de fond « sticky » : reste collé au viewport pendant le scroll (comme
   un fixed), mais reste contraint par .content → il se libère et remonte en fin
   de page pour dévoiler le footer dessous. Il occupe 100vh de flux en haut ;
   <main> est remonté de -100vh (voir index.vue) pour venir le chevaucher. */
.gl {
  position: sticky;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  z-index: 0;
  display: block;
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
