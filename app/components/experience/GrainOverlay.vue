<script setup lang="ts">
/**
 * Grain filmique d'ambiance : bruit SVG (feTurbulence) en overlay très basse
 * opacité, qui scintille par petits déplacements. Pur CSS → SSR-safe, aucune
 * dépendance. Décoratif (aria-hidden).
 */
</script>

<template>
  <div class="grain" aria-hidden="true" />
</template>

<style scoped>

.grain {
  position: fixed; inset: 0; z-index: 55; pointer-events: none;
  overflow: hidden; opacity: .02; mix-blend-mode: overlay;
}
.grain::before {
  content: ""; position: absolute; top: -60%; left: -60%; width: 220%; height: 220%;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  background-size: 140px 140px;
}
</style>
