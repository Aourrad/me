<script setup lang="ts">
/** Intelligence artificielle : usages d'abord, puis un exemple vérifiable, les mots techniques et les précautions. */
const { data: home } = await useHomeContent()
const ia = computed(() => home.value.content.ia)
const page = computed(() => home.value.content.iaPage)

const PATH = '/intelligence-artificielle'
const contact = { path: '/contact', query: { type: 'intelligence-artificielle' } }
const title = `Intelligence artificielle — ${profile.name}`
const description = 'Créer, comprendre, organiser, automatiser, développer, apprendre : ce que l’intelligence artificielle peut faire pour vous, avec ses précautions.'
const origin = await useSiteOrigin()
useHead({
  title,
  script: [
    { type: 'application/ld+json', innerHTML: breadcrumb(origin, ['Accueil', '/'], ['Intelligence artificielle', PATH]) },
    {
      type: 'application/ld+json',
      innerHTML: jsonLd({
        '@type': 'Service', name: 'Intelligence artificielle', description, url: origin + PATH, provider: { '@type': 'Person', name: profile.name, url: `${origin}/` },
      }),
    },
  ],
})
useSeoMeta({ description, ogTitle: title, ogDescription: description, ogImage: `${origin}/og-image.png`, twitterCard: 'summary_large_image' })
onMounted(() => trackEvent('service-consulte', { categorie: 'intelligence-artificielle' }))
</script>

<template>
  <PageShell kicker="IA" :title="page.title">
    <p class="lead">{{ page.lead }}</p>

    <h2>Ce qu’elle peut faire pour vous</h2>
    <ul class="rows" role="list">
      <li v-for="(n, i) in ia.nodes" :id="`univers-${i + 1}`" :key="n.k">
        <h3>{{ n.h }}</h3>
        <div>
          <p>{{ n.p }}</p>
          <p v-if="n.example"><b>Exemple :</b> {{ n.example }}</p>
          <p v-if="n.benefit"><b>Intérêt :</b> {{ n.benefit }}</p>
        </div>
      </li>
    </ul>
    <div class="go"><NuxtLink class="cta" :to="contact" data-cursor="Écrire">Parlons de votre projet</NuxtLink></div>

    <h2>{{ ia.hub.h }}</h2>
    <p>{{ ia.hub.p }}</p>
    <SourcedAnswer />

    <h2>Ce que nous vérifions ensemble</h2>
    <ul class="rows" role="list"><li v-for="r in page.rules" :key="r.k"><h3>{{ r.k }}</h3><p>{{ r.d }}</p></li></ul>

    <h2>Les mots techniques, en clair</h2>
    <ul class="rows" role="list"><li v-for="n in page.notions" :key="n.k"><h3>{{ n.k }}</h3><p>{{ n.d }}</p></li></ul>

    <div class="go">
      <NuxtLink class="cta" :to="contact" data-cursor="Écrire">Parlons de votre projet</NuxtLink>
      <NuxtLink class="link-2 mono" to="/services" data-cursor="Voir">Toutes les prestations</NuxtLink>
    </div>
  </PageShell>
</template>

<style scoped>
.rows { list-style: none; border-bottom: 1px solid var(--line); margin-top: var(--f4); }
.rows li { border-top: 1px solid var(--line); padding: var(--f4) 0; display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 2fr); gap: 6px var(--f5); scroll-margin-top: 110px; }
.rows li:target { border-top-color: var(--prime); }
.rows h3 { font-size: 16px; font-weight: 600; line-height: 1.4; color: var(--ink); }
.rows p { color: var(--muted); line-height: 1.6; }
.rows p + p { margin-top: 8px; }
.rows b { color: var(--ink); font-weight: 600; }
.go { display: flex; flex-wrap: wrap; align-items: center; gap: var(--f4) var(--f5); margin-top: var(--f6); }
@media (max-width: 600px) { .rows li { grid-template-columns: minmax(0, 1fr); } }
</style>
