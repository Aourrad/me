<script setup lang="ts">
/** Fiche d'une prestation : besoin, contenu, déroulé, coûts à prévoir, puis le formulaire avec la catégorie cochée. */
definePageMeta({ key: route => route.fullPath })

const slug = useRoute().params.slug as string
const { data } = await useServices(`service-${slug}`, r => ({ service: r.items.find(s => s.slug === slug), sure: r.sure }))
const service = data.value?.service
// En panne, une fiche absente de la copie embarquée peut exister : ce n'est pas une 404.
if (!service) throw createError({ statusCode: data.value?.sure ? 404 : 503, fatal: true })

const paragraphs = service.body.split(/\n\s*\n/)
const contact = { path: '/contact', query: { type: service.slug } }

const title = `${service.name} — ${profile.name}`
const origin = await useSiteOrigin()
const url = `${origin}/services/${service.slug}`
const ld = (data: object) => ({ type: 'application/ld+json' as const, innerHTML: JSON.stringify({ '@context': 'https://schema.org', ...data }) })
useHead({
  title,
  script: [
    { type: 'application/ld+json', innerHTML: breadcrumb(origin, ['Accueil', '/'], ['Services', '/services'], [service.name, `/services/${service.slug}`]) },
    ld({ '@type': 'Service', name: service.name, description: service.description, url, provider: { '@type': 'Person', name: profile.name, url: `${origin}/` } }),
    ...service.faq.length
      ? [ld({ '@type': 'FAQPage', mainEntity: service.faq.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) })]
      : [],
  ],
})
useSeoMeta({
  description: service.description, ogTitle: title, ogDescription: service.description, ogImage: `${origin}/og-image.png`, twitterCard: 'summary_large_image',
})
onMounted(() => trackEvent('service-consulte', { categorie: service.slug }))
</script>

<template>
  <PageShell kicker="SERVICES" :title="service.title">
    <template #trail>
      <nav class="trail mono" aria-label="Fil d’Ariane">
        <ol>
          <li><NuxtLink to="/">Accueil</NuxtLink></li>
          <li><NuxtLink to="/services">Services</NuxtLink></li>
          <li aria-current="page">{{ service.name }}</li>
        </ol>
      </nav>
    </template>

    <div class="need">«&nbsp;{{ service.need }}&nbsp;»</div>
    <p class="lead">{{ service.lead }}</p>
    <div class="body"><p v-for="(p, i) in paragraphs" :key="i">{{ p }}</p></div>

    <h2>Ce que je fais</h2>
    <ul class="dash"><li v-for="o in service.offers" :key="o">{{ o }}</li></ul>

    <h2>Par exemple</h2>
    <ul class="dash"><li v-for="e in service.examples" :key="e">{{ e }}</li></ul>

    <h2>Comment cela se passe</h2>
    <ol class="rows steps"><li v-for="(s, i) in service.steps" :key="i"><h3>{{ s.b }}</h3><p>{{ s.p }}</p></li></ol>

    <h2>Ce qu’il faut prévoir de votre côté</h2>
    <ul class="rows"><li v-for="(c, i) in service.costs" :key="i"><h3>{{ c.k }}</h3><p>{{ c.p }}</p></li></ul>

    <template v-if="service.faq.length">
      <h2>Questions fréquentes</h2>
      <ul class="rows"><li v-for="(f, i) in service.faq" :key="i"><h3>{{ f.q }}</h3><p>{{ f.a }}</p></li></ul>
    </template>

    <div class="go">
      <NuxtLink class="cta" :to="contact" data-cursor="Écrire">Parlons de votre projet</NuxtLink>
      <NuxtLink class="link-2 mono" to="/services" data-cursor="Voir">Toutes les prestations</NuxtLink>
    </div>
  </PageShell>
</template>

<style scoped>
.trail { font-size: 11px; letter-spacing: .1em; text-transform: uppercase; color: var(--muted); margin-bottom: var(--f5); }
.trail ol { list-style: none; display: flex; flex-wrap: wrap; gap: 4px 0; }
.trail li + li::before { content: "/"; margin: 0 10px; color: var(--ink-dim); }
.trail li a { color: var(--ink); text-decoration: none; padding: 7px 0; }
.trail li a:hover, .trail li a:focus-visible { text-decoration: underline; text-decoration-color: var(--prime); text-underline-offset: 4px; }
.need { margin-top: var(--f4); color: var(--prime-ink); font-size: clamp(18px, 2vw, 22px); }
.body { margin-top: var(--f5); }
.body p { color: var(--muted); line-height: 1.7; }
.body p + p { margin-top: var(--f4); }
.dash { list-style: none; color: var(--muted); line-height: 1.6; }
.dash li { position: relative; padding: 5px 0 5px 24px; }
.dash li::before { content: ""; position: absolute; left: 0; top: 1.15em; width: 12px; height: 1px; background: var(--prime); }
.rows { list-style: none; counter-reset: step; border-bottom: 1px solid var(--line); margin-top: var(--f4); }
.rows li { border-top: 1px solid var(--line); padding: var(--f4) 0; display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 2fr); gap: 6px var(--f5); }
.rows h3 { font-size: 16px; font-weight: 600; line-height: 1.4; color: var(--ink); }
.rows p { color: var(--muted); line-height: 1.6; }
.steps li { counter-increment: step; }
.steps h3::before { content: counter(step) ". "; color: var(--prime-ink); }
.go { display: flex; flex-wrap: wrap; align-items: center; gap: var(--f4) var(--f5); margin-top: var(--f6); }
@media (max-width: 600px) { .rows li { grid-template-columns: minmax(0, 1fr); } }
</style>
