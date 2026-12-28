<script setup lang="ts">
/** Domaines de compétences de « À propos » (contenu CMS facultatif). */
import type { Skill } from '~~/shared/homeContent'

defineProps<{ items: Skill[] }>()
</script>

<template>
  <ul class="skills" role="list">
    <li v-for="(s, i) in items" :key="s.k" data-enter :style="{ '--i': i }">
      <h3>{{ s.k }}</h3>
      <p>{{ s.d }}</p>
      <ul v-if="s.tags.length" class="tags mono" aria-label="Outils">
        <li v-for="t in s.tags" :key="t">{{ t }}</li>
      </ul>
    </li>
  </ul>
</template>

<style scoped>
.skills { list-style: none; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--f4); margin-top: var(--f5); width: min(100%, 720px); text-align: left; }
.skills > li { border: 1px solid var(--line); padding: var(--f4); background: color-mix(in srgb, var(--bg) 82%, transparent); backdrop-filter: blur(6px); }
h3 { font-size: 17px; font-weight: 600; margin-bottom: 8px; }
p { font-size: 14px; line-height: 1.55; color: var(--muted); }
.tags { list-style: none; display: flex; flex-wrap: wrap; gap: 6px; margin-top: 12px; }
.tags li { font-size: 10px; letter-spacing: .1em; text-transform: uppercase; color: var(--prime-ink); border: 1px solid color-mix(in srgb, var(--prime) 35%, transparent); padding: 3px 7px; }
@media (max-width: 760px) { .skills { grid-template-columns: minmax(0, 1fr); gap: 12px; } .skills > li { padding: 14px; } }
</style>
