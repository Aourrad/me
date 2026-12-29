<script setup lang="ts">
/**
 * Aperçu du Journal sur l'accueil : 3 articles récents → /articles.
 * API CMS, démonstration sans API ; non-awaité (Nuxt résout l'asyncData au SSR).
 */
defineProps<{ id: string, title: string }>()
const api = resolveArticleApi()
const { data: journal } = useAsyncData('home-journal', async () => (await fetchArticleList(api)).slice(0, 3))
</script>

<template>
  <section :id="id" class="jr">
    <div class="jr-head">
      <div>
        <div class="kicker mono">JOURNAL</div>
        <h2 class="jr-title">{{ title }}</h2>
      </div>
      <NuxtLink class="jr-all mono" to="/articles" data-cursor="Ouvrir">Voir le journal →</NuxtLink>
    </div>
    <div class="jr-grid">
      <ArticleCard v-for="a in journal ?? []" :key="a.slug" :article="a" />
    </div>
  </section>
</template>

<style scoped>
.kicker { display: inline-flex; align-items: center; gap: 14px; font-size: 12px; letter-spacing: .32em; text-transform: uppercase; color: var(--iris-soft); margin-bottom: var(--f4); }
.kicker::before { content: ""; width: 34px; height: 1px; background: var(--prime-2); }
.jr { position: relative; z-index: 10; padding: var(--f7) var(--pad-x); }
.jr-head {
  display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between;
  gap: var(--f4); max-width: 1200px; margin: 0 auto var(--f6);
}
.jr-title {
  font-family: "Space Grotesk", sans-serif; font-weight: 600; letter-spacing: -.03em;
  font-size: clamp(28px, 4vw, 46px); line-height: 1.05; color: var(--ink); margin-top: 4px;
}
.jr-all {
  font-size: 12px; letter-spacing: .14em; text-transform: uppercase; color: var(--prime-ink);
  text-decoration: none; white-space: nowrap; transition: color .3s ease, letter-spacing .3s ease;
}
.jr-all:hover { letter-spacing: .22em; }
.jr-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; max-width: 1200px; margin: 0 auto; }
@media (max-width: 900px) { .jr-grid { grid-template-columns: 1fr 1fr; } }
@media (max-width: 600px) { .jr-grid { grid-template-columns: 1fr; } }
</style>
