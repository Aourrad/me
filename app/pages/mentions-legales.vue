<script setup lang="ts">
/** Identité saisie dans la configuration du backend (LEGAL_*) : rien n'est écrit ici, le dépôt est public. */
const { data: form } = await useContactForm()
const legal = computed(() => form.value?.legal)
useHead({ title: `Mentions légales — ${profile.name}` })
useSeoMeta({ description: 'Éditeur, hébergeur et contact du site ÉPURE.' })
</script>

<template>
  <PageShell kicker="LÉGAL" title="Mentions légales">
    <template v-if="legal">
      <h2>Éditeur du site</h2>
      <p>{{ legal.name }}, {{ legal.status }}</p>
      <p>SIRET : {{ legal.siret }}</p>
      <p v-if="legal.vat">TVA intracommunautaire : {{ legal.vat }}</p>
      <p>{{ legal.address }}</p>
      <p>Téléphone : {{ legal.phone }}</p>
      <p>E-mail : <a :href="`mailto:${profile.email}`">{{ profile.email }}</a></p>
      <p>Directeur de la publication : {{ legal.name }}</p>
      <h2>Hébergeur</h2>
      <p>{{ legal.hostName }}</p>
      <p>{{ legal.hostAddress }}</p>
      <p>Téléphone : {{ legal.hostPhone }}</p>
    </template>
    <p v-else class="lead">
      L’identité de l’éditeur et de l’hébergeur n’est pas disponible pour le moment. Pour toute question :
      <a :href="`mailto:${profile.email}`">{{ profile.email }}</a>
    </p>
    <h2>Données personnelles</h2>
    <p><NuxtLink to="/confidentialite">Comment vos données sont utilisées</NuxtLink></p>
  </PageShell>
</template>
