<script setup lang="ts">
/** Prestations ou études de cas sur l'accueil : une liste de liens, pas une grille de cartes de plus. */
defineProps<{ title: string, base: string, items: { slug: string, name: string, text: string }[] }>()
</script>

<template>
  <div class="links" data-enter>
    <h3>{{ title }}</h3>
    <ul role="list">
      <li v-for="s in items" :key="s.slug">
        <NuxtLink :to="`${base}/${s.slug}`" data-cursor="Lire">
          <span class="text">{{ s.text }}</span>
          <span class="name">{{ s.name }}&nbsp;→</span>
        </NuxtLink>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.links { width: min(100%, 720px); margin-top: var(--f5); padding: var(--f4); text-align: left; background: color-mix(in srgb, var(--bg) 82%, transparent); }
h3 { font-size: 17px; font-weight: 600; margin-bottom: 8px; }
ul { list-style: none; border-bottom: 1px solid var(--line); }
a { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 2px var(--f4); padding: 11px 0; border-top: 1px solid var(--line); font-size: 15px; text-decoration: none; transition: border-color .3s; }
a:hover, a:focus-visible { border-color: var(--prime); }
a:focus-visible { outline: 1px solid var(--prime); outline-offset: -1px; }
.text { color: var(--muted); }
.name { color: var(--ink); }
@media (max-width: 760px) { .links { padding: 14px; background: var(--bg); } }
</style>
