<script setup lang="ts">
const motionKey = useReducedMotionKey()

// Canonique, og:url et vérification Search Console : posés une fois pour toutes les pages.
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
  <div>
    <NuxtRouteAnnouncer />
    <NuxtLayout :key="motionKey">
      <NuxtPage />
    </NuxtLayout>
  </div>
</template>
