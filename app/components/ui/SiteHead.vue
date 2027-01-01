<script setup lang="ts">
/**
 * Canonique, og:url et vérification Search Console, posés une fois pour toutes les pages. À côté de la page
 * et non dans app.vue : attendre l'accueil y retarderait d'autant les lectures de chaque page.
 */
const route = useRoute()
const origin = await useSiteOrigin()
const { data: home } = await useHomeContent()
useHead(() => {
  const url = origin + (route.path.replace(/\/+$/, '') || '/') // /parcours/ et /parcours : une seule canonique
  const token = home.value.content.site?.googleVerification
  return {
    link: [{ rel: 'canonical', href: url }],
    meta: [{ property: 'og:url', content: url }, ...(token ? [{ name: 'google-site-verification', content: token }] : [])],
  }
})
</script>

<template>
  <NuxtRouteAnnouncer />
</template>
