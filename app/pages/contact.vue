<script setup lang="ts">
/** Contact : formulaire si l'API répond et l'autorise, sinon e-mail (panne, sans script, identité légale manquante). */
const { turnstileSiteKey } = useRuntimeConfig().public
const { data: form } = await useContactForm()
// Vérification exigée mais clé publique absente : aucun envoi ne passerait.
const open = computed(() => !!form.value?.open && (!form.value.protection || !!turnstileSiteKey))

const title = `Parlons de votre projet — ${profile.name}`
const description = 'Présentez votre projet en trois étapes. Une idée suffit pour commencer.'
const origin = await useSiteOrigin()
useHead({ title, script: [{ type: 'application/ld+json', innerHTML: breadcrumb(origin, ['Accueil', '/'], ['Contact', '/contact']) }] })
useSeoMeta({ description, ogTitle: title, ogDescription: description, ogImage: `${origin}/og-image.png`, twitterCard: 'summary_large_image' })
</script>

<template>
  <PageShell kicker="CONTACT" title="Parlons de votre projet">
    <p class="lead">Une idée suffit pour commencer. Expliquez-moi ce que vous aimeriez réaliser, avec vos mots.</p>
    <p class="by-mail" :class="{ 'no-script': open }">
      Écrivez-moi en décrivant votre projet : <a :href="`mailto:${profile.email}`">{{ profile.email }}</a>
    </p>
    <ProjectForm v-if="form && open" class="with-script" :form="form" />
  </PageShell>
</template>

<style scoped>
.by-mail { margin-top: var(--f5); }
.by-mail.no-script { display: none; }
@media (scripting: none) {
  .by-mail.no-script { display: block; }
  .with-script { display: none; }
}
</style>
