<script setup lang="ts">
import { fetchArticleList, resolveArticleApi } from '~/composables/useArticle'

/**
 * Index du Journal : grille des articles (API CMS, démonstration sans API). Même DA que
 * la page de lecture (barre, thème, curseur/grain du layout, zéro radius). SSR/SEO.
 */
const api = resolveArticleApi()
const { data: articles, error } = await useAsyncData('journal-index', () => fetchArticleList(api))
if (error.value) throw createError({ statusCode: error.value.statusCode, fatal: true })

useHead({ title: 'Journal — ÉPURE' })
useSeoMeta({
  description: 'Notes d’ingénierie et de design du studio ÉPURE : WebGL, performance, architecture.',
  ogTitle: 'Journal — ÉPURE',
  ogType: 'website',
})
</script>

<template>
  <div class="journal-page">
    <div class="top-fade" aria-hidden="true" />
    <header class="bar">
      <NuxtLink class="brand mono" to="/" data-cursor="Retour">← ÉPURE</NuxtLink>
      <span class="bar-kicker mono">JOURNAL</span>
      <ThemeToggle />
    </header>

    <main class="wrap">
      <header class="head">
        <div class="kicker mono">JOURNAL</div>
        <h1 class="title">Notes d’ingénierie&nbsp;&amp; de design.</h1>
        <p class="lead">
          Les coulisses du studio : décisions techniques, explorations visuelles et
          arbitrages de performance — documentés au fil des projets.
        </p>
      </header>

      <p v-if="!articles?.length" class="lead">Aucun article publié pour le moment.</p>
      <div v-else class="grid">
        <ArticleCard v-for="a in articles" :key="a.slug" :article="a" />
      </div>
    </main>
  </div>
</template>

<style scoped>
.journal-page { min-height: 100vh; position: relative; }
.top-fade {
  position: fixed; top: 0; left: 0; right: 0; height: 120px; z-index: 40; pointer-events: none;
  background: linear-gradient(to bottom, var(--bg) 0, var(--bg) 38%, transparent 100%);
}
.bar {
  position: fixed; top: 0; left: 0; right: 0; z-index: 45;
  display: flex; align-items: center; justify-content: space-between; gap: var(--f5);
  padding: var(--f4) var(--pad-x);
}
.brand { font-size: 12px; letter-spacing: .18em; text-transform: uppercase; color: var(--ink); text-decoration: none; transition: color .3s; }
.brand:hover { color: var(--prime-ink); }
.bar-kicker { font-size: 11px; letter-spacing: .22em; text-transform: uppercase; color: var(--ink-dim); }

.wrap { max-width: min(1080px, 92vw); margin: 0 auto; padding: 150px 0 var(--f7); }
.head { margin-bottom: var(--f6); max-width: 60ch; }
.head .kicker {
  display: inline-flex; align-items: center; gap: 14px; font-size: 12px; letter-spacing: .28em;
  text-transform: uppercase; color: var(--iris-soft); margin-bottom: var(--f4);
}
.head .kicker::before { content: ""; width: 34px; height: 1px; background: var(--prime-2); }
.title {
  font-family: "Space Grotesk", sans-serif; font-weight: 600; letter-spacing: -.03em; line-height: 1.05;
  font-size: clamp(32px, 5vw, 56px); color: var(--ink);
}
.lead { margin-top: var(--f4); font-size: clamp(16px, 1.4vw, 19px); line-height: 1.6; color: var(--muted); }

.grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }
@media (max-width: 900px) { .grid { grid-template-columns: 1fr 1fr; } }
@media (max-width: 600px) { .grid { grid-template-columns: 1fr; } }
</style>
