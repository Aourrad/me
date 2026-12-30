<script setup lang="ts">
import { fetchArticle, fetchArticleList, formatDate, resolveArticleApi, type Article } from '~/composables/useArticle'

/**
 * Page de lecture d'un article. Le contenu est une liste de blocs typés
 * (BlockRenderer) : prose, image, galerie, schéma, prototype…
 * Données via l'API CMS (Laravel), démonstration sans API. SSR : texte dans le DOM (SEO).
 * Respecte la DA globale (thème clair/sombre, mono, zéro radius, curseur/grain).
 */
definePageMeta({ key: route => route.fullPath }) // remonte à chaque changement de slug

const route = useRoute()

// Progression de lecture (scroll natif) — enregistrée AVANT tout await.
const progress = ref(0)
onMounted(() => {
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight
    progress.value = max > 0 ? Math.min(1, scrollY / max) : 0
  }
  window.addEventListener('scroll', onScroll, { passive: true })
  onScroll()
  onBeforeUnmount(() => window.removeEventListener('scroll', onScroll))
})

const slug = route.params.slug as string
const api = resolveArticleApi() // résolu dans le setup (avant tout await)
const { data, error } = await useAsyncData(`article-${slug}`, async () => {
  const found = await fetchArticle(slug, api)
  if (!found) return { article: null as Article | null, others: [] as Article[] }
  // « Lire ensuite » est secondaire : sa panne ne masque pas l'article.
  const list = await fetchArticleList(api).catch(() => [] as Article[])
  return { article: found, others: list.filter(a => a.slug !== slug).slice(0, 2) }
})

// Panne : 502, 503 ou 504 (voir getJson).
if (error.value) throw createError({ statusCode: error.value.statusCode, fatal: true })

// Slug inconnu → vraie 404 (rendue par error.vue), pas l'article de démo.
if (!data.value?.article) {
  throw createError({ statusCode: 404, statusMessage: 'Article introuvable', fatal: true })
}

const origin = await useSiteOrigin()
const article = data.value.article
const others = data.value.others

// Liens internes : seules les prestations et études publiées sont des destinations.
const [{ data: service }, { data: study }] = await Promise.all([
  useServices(`article-service-${slug}`, r => r.items.filter(s => s.slug === article.service).map(s => ({ to: `/services/${s.slug}`, name: s.name }))[0] ?? null),
  useCaseStudies(`article-study-${slug}`, r => r.items.filter(s => s.slug === article.study).map(s => ({ to: `/projets/${s.slug}`, name: s.name }))[0] ?? null),
])
const serviceLink = article.service === 'intelligence-artificielle'
  ? { to: '/intelligence-artificielle', name: 'Intelligence artificielle' }
  : service.value ?? { to: '/services', name: 'Ce que je peux faire pour vous' }

const title = `${article.title} — ÉPURE`
const description = article.description || article.excerpt
const image = article.cover.src || `${origin}/og-image.png`

useHead({
  title,
  // Données structurées (schema.org) → rich results
  script: [{
    type: 'application/ld+json',
    innerHTML: jsonLd({
      '@type': 'Article',
      headline: article.title,
      description,
      image,
      inLanguage: article.locale ?? 'fr',
      articleSection: article.category?.label,
      datePublished: article.date,
      author: { '@type': 'Person', name: article.author },
      mainEntityOfPage: `${origin}/articles/${slug}`,
    }),
  }, {
    type: 'application/ld+json',
    innerHTML: breadcrumb(origin, ['Accueil', '/'], ['Journal', '/articles'], [article.title, `/articles/${slug}`]),
  }],
})
useSeoMeta({
  description,
  ogTitle: title,
  ogDescription: description,
  ogType: 'article',
  ogImage: image,
  twitterCard: 'summary_large_image',
  articleAuthor: [article.author],
  articlePublishedTime: article.date,
})
onMounted(() => article.category && trackEvent('article-consulte', { categorie: article.category.key }))
</script>

<template>
  <div class="article-page">
    <!-- Voile de fondu + barre de progression + barre supérieure -->
    <div class="top-fade" aria-hidden="true" />
    <div class="reading-bar" aria-hidden="true"><span :style="{ transform: `scaleX(${progress})` }" /></div>

    <header class="bar">
      <NuxtLink class="brand mono" to="/" data-cursor="Retour">← ÉPURE</NuxtLink>
      <span class="bar-kicker mono">{{ article.kicker }}</span>
      <ThemeToggle />
    </header>

    <main class="wrap">
      <nav class="trail mono" aria-label="Fil d’Ariane">
        <ol>
          <li><NuxtLink to="/">Accueil</NuxtLink></li>
          <li><NuxtLink to="/articles">Journal</NuxtLink></li>
          <li aria-current="page">{{ article.title }}</li>
        </ol>
      </nav>

      <article>
        <header class="hero">
          <div class="kicker mono">{{ article.kicker }}</div>
          <h1 class="title">{{ article.title }}</h1>
          <p class="excerpt">{{ article.excerpt }}</p>
          <div class="meta mono">
            <span>{{ article.author }}</span>
            <span>{{ formatDate(article.date) }}</span>
            <span>{{ article.readingTime }} min de lecture</span>
          </div>
          <ArticleMedia
            class="cover" :tone="article.cover.tone" :src="article.cover.src"
            :label="article.cover.label" ratio="21 / 9"
          />
        </header>

        <BlockRenderer :blocks="article.blocks" />
      </article>

      <aside class="related" aria-label="Pour aller plus loin">
        <h2 class="more-h mono">Pour aller plus loin</h2>
        <ul class="dash" role="list">
          <li>Prestation : <NuxtLink :to="serviceLink.to" data-cursor="Voir">{{ serviceLink.name }}</NuxtLink></li>
          <li v-if="study">Projet : <NuxtLink :to="study.to" data-cursor="Lire">{{ study.name }}</NuxtLink></li>
        </ul>
      </aside>

      <section v-if="others.length" class="more">
        <h2 class="more-h mono">Lire ensuite</h2>
        <div class="more-grid">
          <ArticleCard v-for="a in others" :key="a.slug" :article="a" />
        </div>
      </section>

      <footer class="foot">
        <NuxtLink class="back mono" to="/" data-cursor="Retour">← Retour à l’accueil</NuxtLink>
      </footer>
    </main>
  </div>
</template>

<style scoped src="~/assets/css/fiche.css"></style>
<style scoped>
/* Même taille que la prose : `ch` en dépend, les colonnes s’alignent. */
.related { max-width: 68ch; margin: var(--f6) auto 0; font-size: clamp(16px, 1.25vw, 19px); }
.related a { color: var(--ink); text-decoration-color: var(--prime); text-underline-offset: 4px; }
.article-page { min-height: 100vh; position: relative; }

/* Voile de fondu haut (comme l'accueil) : le contenu s'efface sous la barre. */
.top-fade {
  position: fixed; top: 0; left: 0; right: 0; height: 120px; z-index: 40; pointer-events: none;
  background: linear-gradient(to bottom, var(--bg) 0, var(--bg) 38%, transparent 100%);
}
.reading-bar { position: fixed; top: 0; left: 0; width: 100%; height: 2px; z-index: 60; background: var(--line); pointer-events: none; }
.reading-bar span {
  display: block; height: 100%; width: 100%; transform-origin: left;
  background: linear-gradient(90deg, var(--prime), var(--prime-2)); box-shadow: 0 0 8px rgba(0, 229, 199, .5);
}

/* Barre supérieure */
.bar {
  position: fixed; top: 0; left: 0; right: 0; z-index: 45;
  display: flex; align-items: center; justify-content: space-between; gap: var(--f5);
  padding: var(--f4) var(--pad-x);
}
.brand { font-size: 12px; letter-spacing: .18em; text-transform: uppercase; color: var(--ink); text-decoration: none; transition: color .3s; }
.brand:hover { color: var(--prime-ink); }
.bar-kicker {
  font-size: 11px; letter-spacing: .22em; text-transform: uppercase; color: var(--ink-dim);
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}
@media (max-width: 640px) { .bar-kicker { display: none; } }

/* Contenu */
.wrap { max-width: min(960px, 94vw); margin: 0 auto; padding: 140px 0 var(--f7); }

.hero { margin-bottom: var(--f6); }
.hero .kicker {
  display: inline-flex; align-items: center; gap: 14px; font-size: 12px; letter-spacing: .28em;
  text-transform: uppercase; color: var(--iris-soft); margin-bottom: var(--f4);
}
.hero .kicker::before { content: ""; width: 34px; height: 1px; background: var(--prime-2); }
.title {
  font-family: "Space Grotesk", sans-serif; font-weight: 600; letter-spacing: -.03em; line-height: 1.05;
  font-size: clamp(32px, 5.5vw, 60px); color: var(--ink); max-width: 20ch;
}
.excerpt {
  margin-top: var(--f4); font-size: clamp(17px, 1.5vw, 21px); line-height: 1.6;
  color: color-mix(in srgb, var(--ink) 72%, var(--bg)); max-width: 60ch;
}
.meta {
  display: flex; flex-wrap: wrap; gap: 10px var(--f5); margin: var(--f5) 0 var(--f6);
  font-size: 12px; letter-spacing: .1em; text-transform: uppercase; color: var(--ink-dim);
}
.meta span { position: relative; }
.meta span + span::before {
  content: ""; position: absolute; left: calc(var(--f5) / -2); top: 50%;
  width: 3px; height: 3px; background: var(--prime); transform: translate(-50%, -50%);
}
.cover { margin-top: var(--f5); }

/* Lire ensuite */
.more { margin-top: var(--f7); padding-top: var(--f6); border-top: 1px solid var(--line); }
.more-h { font-size: 12px; letter-spacing: .24em; text-transform: uppercase; color: var(--ink-dim); margin-bottom: var(--f5); }
.more-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
@media (max-width: 640px) { .more-grid { grid-template-columns: 1fr; } }

.foot { margin-top: var(--f6); padding-top: var(--f5); border-top: 1px solid var(--line); }
.back { font-size: 13px; letter-spacing: .12em; text-transform: uppercase; color: var(--ink-dim); text-decoration: none; transition: color .3s; }
.back:hover { color: var(--prime-ink); }

@media (prefers-reduced-motion: reduce) { .reading-bar span { transition: none; } }
</style>
