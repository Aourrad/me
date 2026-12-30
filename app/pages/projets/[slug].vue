<script setup lang="ts">
/** Étude de cas : lecture simple, puis technique. Une rubrique vide n'est pas affichée. */
definePageMeta({ key: route => route.fullPath })

const slug = useRoute().params.slug as string
// Ensemble : en panne, les deux délais ne s'additionnent pas.
const [{ data }, { data: services }] = await Promise.all([
  useCaseStudies(`etude-${slug}`, r => ({ study: r.items.find(s => s.slug === slug), sure: r.sure })),
  useServices('etude-services', r => r.items.map(({ slug, name }) => ({ slug, name, to: `/services/${slug}` }))),
])
const study = data.value?.study
// En panne, une étude absente de la copie embarquée peut exister : ce n'est pas une 404.
if (!study) throw createError({ statusCode: data.value?.sure ? 404 : 503, fatal: true })

const AI = { slug: 'intelligence-artificielle', name: 'Intelligence artificielle', to: '/intelligence-artificielle' }
const related = [...services.value ?? [], AI].filter(s => study.services.includes(s.slug))
const contact = { path: '/contact', query: study.services[0] ? { type: study.services[0] } : {} }

const filled = (parts: { h: string, text: string | null }[]) => parts.flatMap(({ h, text }) => text ? [{ h, paragraphs: text.split(/\n\s*\n/) }] : [])
const simple = filled([
  { h: 'Le contexte', text: study.context }, { h: 'Le problème', text: study.problem }, { h: 'Pour qui', text: study.audience },
  { h: 'Mon rôle', text: study.role }, { h: 'La solution', text: study.solution },
])
const closing = filled([{ h: 'Ce que j’en retiens', text: study.lessons }, { h: 'La suite', text: study.next }])
const technical = [study.constraints, study.decisions, study.tools, study.difficulties].some(l => l.length) || !!study.architecture || closing.length > 0

const title = `${study.name} — ${profile.name}`
const origin = await useSiteOrigin()
const url = `${origin}/projets/${study.slug}`
useHead({
  title,
  script: [
    { type: 'application/ld+json', innerHTML: breadcrumb(origin, ['Accueil', '/'], ['Réalisations', '/#projets'], [study.name, `/projets/${study.slug}`]) },
    { type: 'application/ld+json', innerHTML: jsonLd({ '@type': 'CreativeWork', name: study.name, description: study.description, url, author: { '@type': 'Person', name: profile.name, url: `${origin}/` } }) },
  ],
})
useSeoMeta({
  description: study.description, ogTitle: title, ogDescription: study.description, ogImage: `${origin}/og-image.png`, twitterCard: 'summary_large_image',
})
onMounted(() => trackEvent('etude-consultee', { etude: study.slug }))
</script>

<template>
  <PageShell kicker="RÉALISATIONS" :title="study.title">
    <template #trail>
      <nav class="trail mono" aria-label="Fil d’Ariane">
        <ol>
          <li><NuxtLink to="/">Accueil</NuxtLink></li>
          <li><NuxtLink to="/#projets">Réalisations</NuxtLink></li>
          <li aria-current="page">{{ study.name }}</li>
        </ol>
      </nav>
    </template>

    <p class="lead">{{ study.lead }}</p>

    <template v-for="s in simple" :key="s.h">
      <h2>{{ s.h }}</h2>
      <p v-for="(p, i) in s.paragraphs" :key="i">{{ p }}</p>
    </template>
    <template v-if="study.results.length">
      <h2>Ce que l’on peut vérifier</h2>
      <ul class="dash" role="list"><li v-for="r in study.results" :key="r">{{ r }}</li></ul>
    </template>

    <div class="go">
      <NuxtLink class="cta" :to="contact" data-cursor="Écrire">J’ai un projet similaire</NuxtLink>
    </div>

    <section v-if="technical" class="tech" aria-labelledby="technique">
      <h2 id="technique">Pour aller plus loin, côté technique</h2>
      <template v-if="study.constraints.length">
        <h3>Contraintes</h3>
        <ul class="dash" role="list"><li v-for="c in study.constraints" :key="c">{{ c }}</li></ul>
      </template>
      <template v-if="study.architecture">
        <h3>Architecture</h3>
        <p v-for="(p, i) in study.architecture.split(/\n\s*\n/)" :key="i">{{ p }}</p>
      </template>
      <template v-if="study.decisions.length">
        <h3>Décisions</h3>
        <ul class="rows" role="list"><li v-for="(d, i) in study.decisions" :key="i"><h4>{{ d.k }}</h4><p>{{ d.p }}</p></li></ul>
      </template>
      <template v-if="study.tools.length">
        <h3>Technologies</h3>
        <ul class="tools mono" role="list"><li v-for="t in study.tools" :key="t">{{ t }}</li></ul>
      </template>
      <template v-if="study.difficulties.length">
        <h3>Difficultés rencontrées</h3>
        <ul class="rows" role="list"><li v-for="(d, i) in study.difficulties" :key="i"><h4>{{ d.k }}</h4><p>{{ d.p }}</p></li></ul>
      </template>
      <template v-for="s in closing" :key="s.h">
        <h3>{{ s.h }}</h3>
        <p v-for="(p, i) in s.paragraphs" :key="i">{{ p }}</p>
      </template>
    </section>

    <template v-if="related.length">
      <h2>Prestations liées</h2>
      <ul class="dash" role="list"><li v-for="s in related" :key="s.slug"><NuxtLink :to="s.to" data-cursor="Lire">{{ s.name }}</NuxtLink></li></ul>
    </template>
  </PageShell>
</template>

<style scoped src="~/assets/css/fiche.css"></style>
<style scoped>
.tech { margin-top: var(--f6); padding-top: var(--f5); border-top: 1px solid var(--line); }
.tech > h2 { font-size: 24px; font-weight: 600; letter-spacing: -.02em; }
.tech > h3 { font-size: 18px; font-weight: 600; margin: var(--f5) 0 8px; }
.tech > p { color: var(--muted); line-height: 1.6; }
.tech > p + p { margin-top: 8px; }
.tools { list-style: none; display: flex; flex-wrap: wrap; gap: 8px; }
.tools li { font-size: 12px; letter-spacing: .06em; color: var(--ink); border: 1px solid var(--line); padding: 5px 10px; }
.dash a { color: var(--ink); text-decoration-color: var(--prime); text-underline-offset: 4px; }
</style>
