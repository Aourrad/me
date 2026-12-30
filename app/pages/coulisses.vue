<script setup lang="ts">
/** Coulisses : comment le site est fait et d'où vient son contenu (colophon du CMS). */
const { data: home } = await useHomeContent()
const c = computed(() => home.value.content.colophon)
const debug = useDebugFlag()

const title = `Coulisses — ${profile.name}`
const description = 'Comment ce site est construit, avec quels outils, et où lire son code source.'
const origin = await useSiteOrigin()
useHead({ title, script: [{ type: 'application/ld+json', innerHTML: breadcrumb(origin, ['Accueil', '/'], ['Coulisses', '/coulisses']) }] })
useSeoMeta({ description, ogTitle: title, ogDescription: description, ogImage: `${origin}/og-image.png`, twitterCard: 'summary_large_image' })
</script>

<template>
  <PageShell kicker="COULISSES" :title="c.title">
    <p class="lead">{{ c.body }}</p>
    <h2>Contenu affiché</h2>
    <p>
      {{ home.source === 'cms' ? 'Contenu servi par Laravel et Filament.' : 'Contenu embarqué dans le site.' }}
      <template v-if="debug && home.reason"> ({{ home.reason }})</template>
    </p>
    <template v-if="profile.repo">
      <h2>Code</h2>
      <p><a :href="profile.repo" target="_blank" rel="noopener">Lire le code source</a></p>
    </template>
  </PageShell>
</template>
