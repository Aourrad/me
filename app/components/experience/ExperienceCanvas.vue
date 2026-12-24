<script setup lang="ts">
import { createExperience, type ExperienceHandle } from '~/composables/useExperience'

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

onMounted(() => {
  // Sans WebGL : la page se suffit, on ne crée pas le moteur (three journaliserait une erreur).
  const probe = document.createElement('canvas').getContext('webgl2')
  probe?.getExtension('WEBGL_lose_context')?.loseContext() // contexte jetable : libéré tout de suite
  if (!canvas.value || !probe) return
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  // Le moteur lit la progression via un getter → toujours la valeur courante
  // de la prop réactive, sans coupler le moteur à Vue.
  handle = createExperience(canvas.value, () => props.progress, {
    reducedMotion: reduce,
    theme: theme.value,
    onFps: (v) => { fps.value = v },
  })

  watch(() => props.shift ?? 0, (x) => handle?.setShift(x), { immediate: true })

  watch(() => props.links ?? 0, (x) => handle?.setLinks(x), { immediate: true })

  // Bascule sombre ↔ clair pilotée par l'état de thème.
  watch(theme, (t) => handle?.setTheme(t))

  // Relaye la position souris écran au moteur
  const onMove = (e: PointerEvent) => handle?.setMouseScreen(e.clientX, e.clientY)
  window.addEventListener('pointermove', onMove)
  onBeforeUnmount(() => window.removeEventListener('pointermove', onMove))
})

onBeforeUnmount(() => handle?.dispose())
</script>

<template>
  <canvas ref="canvas" class="gl" aria-hidden="true" />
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
