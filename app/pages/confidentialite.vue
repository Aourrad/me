<script setup lang="ts">
/** Toute modification du texte change PRIVACY_NOTICE_VERSION (shared/projectRequest.ts). */
import { PRIVACY_NOTICE_VERSION } from '~~/shared/projectRequest'

const { data: form } = await useContactForm()
useHead({ title: `Confidentialité — ${profile.name}` })
useSeoMeta({ description: 'Données demandées, utilisation, conservation et droits sur le site ÉPURE.' })
</script>

<template>
  <PageShell kicker="LÉGAL" title="Confidentialité">
    <p class="lead">Ce site ne demande que ce qui sert à répondre à votre projet.</p>

    <h2>Qui est responsable de vos données</h2>
    <p>{{ form?.legal?.name ?? profile.name }}. Contact : <a :href="`mailto:${profile.email}`">{{ profile.email }}</a>. <NuxtLink to="/mentions-legales">Mentions légales</NuxtLink></p>

    <h2>Ce que contient une demande de projet</h2>
    <p>Votre nom, votre e-mail et la description de votre projet sont nécessaires pour vous répondre. Le téléphone, la structure et les autres précisions sont facultatifs. N’indiquez pas d’information sensible (santé, opinions, mots de passe).</p>

    <h2>À quoi elle sert</h2>
    <p>Étudier votre projet, vous répondre et préparer un éventuel devis : ce sont des mesures prises à votre demande avant un contrat (article 6.1.b du RGPD). Vous n’êtes inscrit à aucune liste et aucun compte n’est créé. Vos données ne sont ni vendues, ni envoyées à un service d’intelligence artificielle.</p>

    <h2>Qui y a accès</h2>
    <p>Moi seul, et les prestataires techniques qui hébergent le site et acheminent les e-mails. Les e-mails automatiques ne reprennent pas le contenu de votre demande.</p>

    <h2>Combien de temps</h2>
    <p>
      <template v-if="form">Une demande est effacée après {{ form.retentionMonths }} mois sans activité.</template>
      <template v-else>Une demande est effacée après une période sans activité, indiquée avant l’envoi.</template>
      Si le projet se fait, elle est conservée le temps de notre relation, puis selon les durées imposées par la loi.
    </p>

    <h2>Adresse IP, cookies et mesure d’audience</h2>
    <p>Votre adresse IP sert à limiter le nombre d’envois et figure dans les journaux techniques du serveur ; elle n’est pas enregistrée avec votre demande. Le seul cookie du site retient votre choix de thème clair ou sombre. Si la fréquentation est mesurée, c’est sans cookie, sur ce serveur, et jamais avec ce que vous écrivez.</p>

    <template v-if="form?.protection">
      <h2>Vérification contre les robots</h2>
      <p>Avant l’envoi du formulaire, le service Turnstile de Cloudflare vérifie que vous n’êtes pas un robot. Votre navigateur ne le contacte qu’à l’étape de relecture. Cloudflare reçoit alors votre adresse IP et des informations techniques sur votre navigateur, jamais ce que vous avez écrit. Vous pouvez éviter cette vérification en m’écrivant par e-mail.</p>
    </template>

    <h2>Vos droits</h2>
    <p>Vous pouvez demander à voir, corriger, récupérer ou effacer vos données, ou en limiter l’usage, en écrivant à l’adresse ci-dessus. Vous pouvez aussi adresser une réclamation à la CNIL (cnil.fr).</p>

    <p class="version mono">Version du {{ PRIVACY_NOTICE_VERSION }}</p>
  </PageShell>
</template>

<style scoped>
.version { margin-top: var(--f6); font-size: 12px; }
</style>
