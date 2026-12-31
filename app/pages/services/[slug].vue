<script setup lang="ts">
import { SCOPES } from '~~/shared/services'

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
const ld = (data: object) => ({ type: 'application/ld+json' as const, innerHTML: jsonLd(data) })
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
          <li><BackHome>Accueil</BackHome></li>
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

    <template v-if="service.protection?.length">
      <h2 id="protection">Protéger votre site et vos données</h2>
      <p class="note">Aucun site n’est invulnérable. Ces mesures réduisent les risques et aident à repartir après un incident. L’estimation budgétaire précise celles qui sont retenues.</p>
      <ul class="rows"><li v-for="m in service.protection" :key="m.k"><h3>{{ m.k }} <span class="scope mono">{{ SCOPES[m.scope] }}</span></h3><p>{{ m.p }}</p></li></ul>
    </template>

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

<style scoped src="~/assets/css/fiche.css"></style>
