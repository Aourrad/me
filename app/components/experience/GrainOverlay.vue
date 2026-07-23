<script setup lang="ts">
/**
 * Grain filmique d'ambiance : bruit SVG (feTurbulence) en overlay très basse
 * opacité, qui scintille par petits déplacements. Pur CSS → SSR-safe, aucune
 * dépendance. Décoratif (aria-hidden) et figé en prefers-reduced-motion.
 */
</script>

<template>
  <div class="grain" aria-hidden="true" />
</template>

<style scoped>
/* La texture vit dans ::before, plus large que l'écran, pour pouvoir se déplacer
   sans révéler de bord pendant l'animation de scintillement. */
.grain {
  position: fixed; inset: 0; z-index: 55; pointer-events: none;
  overflow: hidden; opacity: .05; mix-blend-mode: overlay;
}
.grain::before {
  content: ""; position: absolute; top: -60%; left: -60%; width: 220%; height: 220%;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  background-size: 140px 140px;
  animation: grain 7s steps(9) infinite;
}
@keyframes grain {
  0%, 100% { transform: translate(0, 0); }
  10% { transform: translate(-4%, -8%); }
  20% { transform: translate(-12%, 4%); }
  30% { transform: translate(6%, -10%); }
  40% { transform: translate(-8%, 12%); }
  50% { transform: translate(10%, 6%); }
  60% { transform: translate(-10%, -6%); }
  70% { transform: translate(8%, 10%); }
  80% { transform: translate(-6%, -12%); }
  90% { transform: translate(4%, 8%); }
}
@media (prefers-reduced-motion: reduce) {
  .grain::before { animation: none; }
}
</style>
