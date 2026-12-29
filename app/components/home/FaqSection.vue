<script setup lang="ts">
/** Questions fréquentes : `<details>` natif, hors menu et hors storyline 3D. */
import type { HomeContent } from '~~/shared/homeContent'

defineProps<{ faq: NonNullable<HomeContent['faq']> }>()
</script>

<template>
  <section id="faq" class="faq" aria-labelledby="faq-h">
    <h2 id="faq-h">{{ faq.title }}</h2>
    <details v-for="it in faq.items" :key="it.q">
      <summary data-cursor="Voir">{{ it.q }}</summary>
      <p>{{ it.a }}</p>
    </details>
  </section>
</template>

<style scoped>
.faq { position: relative; z-index: 10; max-width: calc(820px + 2 * var(--pad-x)); margin: 0 auto; padding: var(--f7) var(--pad-x); }
h2 { font-size: clamp(28px, 4vw, 44px); font-weight: 600; letter-spacing: -.03em; margin-bottom: var(--f5); }
details { border-top: 1px solid var(--line); background: color-mix(in srgb, var(--bg) 82%, transparent); }
details:last-child { border-bottom: 1px solid var(--line); }
summary { display: flex; justify-content: space-between; gap: var(--f4); padding: var(--f4) 4px; font-size: 17px; font-weight: 500; cursor: pointer; list-style: none; }
summary::-webkit-details-marker { display: none; }
summary::after { content: "+"; color: var(--prime-ink); font-family: "Geist Mono", monospace; }
details[open] summary::after { content: "−"; }
summary:focus-visible { outline: 1px solid var(--prime); outline-offset: -2px; }
p { padding: 0 4px var(--f4); color: var(--muted); line-height: 1.6; max-width: 66ch; }
</style>
