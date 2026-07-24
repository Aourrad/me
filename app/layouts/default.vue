<script setup lang="ts">
/**
 * Layout par défaut : porte le curseur custom et le grain (éléments FIXES, sans
 * dépendance d'empilement) — ils persistent entre les pages du même layout.
 *
 * Le canvas WebGL, lui, vit DANS la page, à l'intérieur de `.content` : ce bloc
 * a un fond opaque (var(--bg)) qui masque le footer pendant le scroll ; le canvas
 * doit donc se trouver AU-DESSUS de ce fond (dans .content) et sous les sections
 * transparentes. S'il était monté ici (hors .content), le fond opaque de .content
 * le recouvrirait entièrement → particules invisibles.
 */
</script>

<template>
  <div>
    <ClientOnly>
      <CustomCursor />
    </ClientOnly>
    <GrainOverlay />
    <slot />
  </div>
</template>
