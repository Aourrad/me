<script setup lang="ts">
/** Parcours : page fixe, hors CMS (specs/003, D6). Textes : docs/designs/003. */
const experiences = [
  { period: 'Depuis septembre 2023', company: 'Foliateam', role: 'Fullstack Developer / DevOps', text: 'Applications internes et portails clients avec Vue.js et Laravel. Pipelines GitLab CI/CD, Docker, Ansible, Terraform et intégration de Keycloak pour le SSO.' },
  { period: 'Janvier 2022 – septembre 2023', company: 'Visual World', role: 'Développeur Full Stack', text: 'Applications Vue.js, Node.js et MongoDB. Authentification avec Keycloak et OAuth2 Proxy. Déploiements Kubernetes avec Rancher.' },
  { period: 'Juin 2020 – juin 2022', company: 'Zen Value', role: 'Développeur web FullStack', text: 'Deux périodes regroupées. Développement Vue.js et Node.js, conteneurisation avec Docker et Docker Compose.' },
  { period: 'Juillet – octobre 2019', company: 'Freelance', role: 'Développeur web', text: 'Conception, refonte et publication de sites avec JavaScript, PHP et WordPress.' },
  { period: 'Novembre 2007 – octobre 2018', company: 'Caves Saint Gilles', role: 'Responsable centre de profit', text: 'Management d’équipe, gestion des commandes et des stocks.' },
]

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
      <li v-for="x in experiences" :key="x.company">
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
