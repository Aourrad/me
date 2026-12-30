<script setup lang="ts">
/** Parcours : expériences éditables dans l'admin ; introduction, formation et langues restent ici. */
const { data: home } = await useHomeContent()
const experiences = computed(() => home.value.content.parcours.items)

const title = `Parcours — ${profile.name}`
const description = `Du management d'équipe au développement full stack et DevOps : expériences, formation et langues d'${profile.name}.`
const origin = await useSiteOrigin()
useHead({ title, script: [{ type: 'application/ld+json', innerHTML: breadcrumb(origin, ['Accueil', '/'], ['Parcours', '/parcours']) }] })
useSeoMeta({
  description,
  ogTitle: title,
  ogDescription: description,
  ogType: 'profile',
  ogImage: `${origin}/og-image.png`,
  twitterCard: 'summary_large_image',
})
</script>

<template>
  <PageShell kicker="PARCOURS" title="Du terrain au développement logiciel">
    <p class="lead">
      Chez Caves Saint Gilles, j’ai appris à organiser le travail d’une équipe et à gérer des contraintes très
      concrètes. En 2018, j’ai engagé une reconversion vers le web. Depuis, j’ai progressivement étendu mon travail
      de l’interface aux API, puis à l’identité et aux outils de déploiement.
    </p>

    <ol class="steps" role="list">
      <li v-for="x in experiences" :key="`${x.company} ${x.period} ${x.role}`">
        <p class="period mono">{{ x.period }}</p>
        <h2>{{ x.company }} · {{ x.role }}</h2>
        <p>{{ x.text }}</p>
      </li>
    </ol>

    <h2>Formation</h2>
    <p>CIFAP, chef de projet multimédia et développement front-end (2018–2019). IFOCOP, développeur web full stack JavaScript, titre de niveau 6 européen (2019–2020).</p>

    <h2>Langues</h2>
    <p>Français et anglais professionnels.</p>
  </PageShell>
</template>

<style scoped>
.steps { list-style: none; margin-top: var(--f6); display: flex; flex-direction: column; gap: var(--f5); }
.steps li { border-left: 1px solid var(--line); padding-left: var(--f4); }
.steps li p { color: var(--muted); line-height: 1.6; }
.steps li .period { font-size: 11px; letter-spacing: .18em; text-transform: uppercase; color: var(--prime-ink); }
.steps li h2 { font-family: "Space Grotesk", sans-serif; font-size: 20px; font-weight: 600; color: var(--ink); margin: 6px 0 8px; }
</style>
