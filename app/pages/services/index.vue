<script setup lang="ts">
/** Prestations : une entrée par besoin, avec les mots du visiteur. */
const event = useRequestEvent()
const { data: list } = await useServices('services', r => ({ sure: r.sure, items: r.items.map(({ slug, name, title, need, lead }) => ({ slug, name, title, need, lead })) }))
const data = computed(() => list.value?.items)
// Panne : la page reste utile au visiteur, mais ne doit pas être indexée sans ses prestations.
if (event && !list.value?.sure) {
  setResponseStatus(event, 503)
  useResponseHeader('retry-after').value = '300'
}

const title = `Services — ${profile.name}`
const description = 'Site internet, application web, conseil, hébergement, accompagnement : choisissez ce qui ressemble à votre besoin.'
const origin = await useSiteOrigin()
useHead({
  title,
  script: [
    { type: 'application/ld+json', innerHTML: breadcrumb(origin, ['Accueil', '/'], ['Services', '/services']) },
    {
      type: 'application/ld+json',
      innerHTML: jsonLd({
        '@type': 'ItemList',
        itemListElement: (data.value ?? []).map((s, i) => ({ '@type': 'ListItem', position: i + 1, name: s.name, url: `${origin}/services/${s.slug}` })),
      }),
    },
  ],
})
useSeoMeta({ description, ogTitle: title, ogDescription: description, ogImage: `${origin}/og-image.png`, twitterCard: 'summary_large_image' })
</script>

<template>
  <PageShell kicker="SERVICES" title="De quoi avez-vous besoin ?">
    <p class="lead">Partez de la phrase qui vous ressemble. Si aucune ne convient, décrivez-moi votre situation avec vos mots.</p>
    <ul v-if="data?.length" class="services" role="list">
      <li v-for="s in data" :key="s.slug">
        <NuxtLink :to="`/services/${s.slug}`" data-cursor="Lire">
          <span class="need">«&nbsp;{{ s.need }}&nbsp;»</span>
          <h2>{{ s.name }}</h2>
          <span class="text">{{ s.lead }}</span>
        </NuxtLink>
      </li>
    </ul>
    <p v-else-if="!list?.sure" class="down" role="status">La liste des prestations est momentanément indisponible. Revenez dans un instant, ou décrivez-moi votre besoin.</p>
    <p class="ai">Une question sur l’intelligence artificielle ? <NuxtLink to="/intelligence-artificielle">Voir ce qu’elle peut faire pour vous</NuxtLink></p>
    <div class="go"><NuxtLink class="cta" to="/contact" data-cursor="Écrire">Parlons de votre projet</NuxtLink></div>
  </PageShell>
</template>

<style scoped>
.services { list-style: none; margin-top: var(--f6); border-bottom: 1px solid var(--line); }
.services li a { display: block; padding: var(--f5) 0; border-top: 1px solid var(--line); text-decoration: none; transition: border-color .3s; }
.services li a:hover, .services li a:focus-visible { border-color: var(--prime); }
.services li a:focus-visible { outline: 1px solid var(--prime); outline-offset: -1px; }
.need { color: var(--prime-ink); font-size: 15px; }
.services a h2 { font-family: "Space Grotesk", sans-serif; font-size: clamp(22px, 3vw, 30px); font-weight: 600; letter-spacing: -.02em; line-height: 1.15; color: var(--ink); margin: 8px 0; }
.text { color: var(--muted); line-height: 1.6; }
.ai, .down { margin-top: var(--f5); }
.go { margin-top: var(--f6); }
</style>
