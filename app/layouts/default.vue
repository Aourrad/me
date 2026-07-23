<script setup lang="ts">
/**
 * Layout par défaut : porte l'expérience WebGL PERSISTANTE (canvas + curseur +
 * grain). Comme le layout n'est pas re-monté entre deux pages du même layout,
 * le moteur three vit une seule fois et transite d'une page à l'autre au lieu
 * d'être détruit/recréé (A1). La progression de scroll vient de l'état partagé
 * `useScrollProgress`, alimenté par chaque page via Lenis.
 */
const progress = useScrollProgress()
</script>

<template>
  <div>
    <ClientOnly>
      <ExperienceCanvas :progress="progress" />
      <CustomCursor />
    </ClientOnly>
    <GrainOverlay />
    <slot />
  </div>
</template>
