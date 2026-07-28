<script setup lang="ts">
/**
 * Bascule de thème réutilisable (switch carré soleil/lune, zéro border-radius).
 * Même visuel que l'accueil ; s'appuie sur l'état partagé useTheme.
 */
const { theme, toggle } = useTheme()
</script>

<template>
  <button
    class="theme-toggle" :class="{ light: theme === 'light' }" type="button"
    role="switch" :aria-checked="theme === 'light'"
    :aria-label="theme === 'light' ? 'Activer le thème sombre' : 'Activer le thème clair'"
    data-cursor="Thème" @click="toggle"
  >
    <svg class="tt-ico tt-sun" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="4.2" />
      <g><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5 5l2.1 2.1M16.9 16.9L19 19M19 5l-2.1 2.1M7.1 16.9L5 19" /></g>
    </svg>
    <span class="tt-thumb" aria-hidden="true" />
    <svg class="tt-ico tt-moon" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M20 14.5A8 8 0 1 1 9.5 4a6.3 6.3 0 0 0 10.5 10.5z" />
    </svg>
  </button>
</template>

<style scoped>
.theme-toggle {
  width: 58px; height: 26px; display: flex; align-items: center; justify-content: space-between;
  padding: 0 6px; border: 1px solid var(--line); position: relative;
  background: color-mix(in srgb, var(--bg) 55%, transparent);
  -webkit-backdrop-filter: blur(8px); backdrop-filter: blur(8px);
  transition: border-color .3s, background .3s; cursor: pointer;
}
.theme-toggle:focus-visible { outline: 1px solid var(--prime); outline-offset: 3px; }
.tt-ico {
  position: relative; z-index: 1; width: 13px; height: 13px; display: block;
  fill: none; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round;
  transition: stroke .3s, opacity .3s;
}
.tt-sun { stroke: var(--ink-dim); opacity: .55; }
.tt-moon { stroke: var(--prime); opacity: 1; }
.theme-toggle.light .tt-sun { stroke: var(--amber); opacity: 1; }
.theme-toggle.light .tt-moon { stroke: var(--ink-dim); opacity: .55; }
.tt-thumb {
  position: absolute; top: 50%; left: 3px; width: 18px; height: 18px; z-index: 0;
  background: color-mix(in srgb, var(--prime) 26%, transparent);
  transform: translateY(-50%) translateX(31px);
  transition: transform .34s cubic-bezier(.16,1,.3,1), background .3s;
}
.theme-toggle.light .tt-thumb { background: color-mix(in srgb, var(--amber) 28%, transparent); transform: translateY(-50%) translateX(0); }
@media (prefers-reduced-motion: reduce) { .tt-thumb { transition: none; } }
</style>
