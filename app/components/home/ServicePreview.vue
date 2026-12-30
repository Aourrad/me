<script setup lang="ts">
/** Aperçu des prestations dans « À propos » : une liste de liens, pas une grille de cartes de plus. */
defineProps<{ items: { slug: string, name: string, need: string }[] }>()
</script>

<template>
  <div class="services" data-enter>
    <h3>Ce que je peux faire pour vous</h3>
    <ul role="list">
      <li v-for="s in items" :key="s.slug">
        <NuxtLink :to="`/services/${s.slug}`" data-cursor="Lire">
          <span class="need">{{ s.need }}</span>
          <span class="name">{{ s.name }}&nbsp;→</span>
        </NuxtLink>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.services { width: min(100%, 720px); margin-top: var(--f5); padding: var(--f4); text-align: left; background: color-mix(in srgb, var(--bg) 82%, transparent); }
h3 { font-size: 17px; font-weight: 600; margin-bottom: 8px; }
ul { list-style: none; border-bottom: 1px solid var(--line); }
a { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 2px var(--f4); padding: 11px 0; border-top: 1px solid var(--line); font-size: 15px; text-decoration: none; transition: border-color .3s; }
a:hover, a:focus-visible { border-color: var(--prime); }
a:focus-visible { outline: 1px solid var(--prime); outline-offset: -1px; }
.need { color: var(--muted); }
.name { color: var(--ink); }
@media (max-width: 760px) { .services { padding: 14px; background: var(--bg); } }
</style>
