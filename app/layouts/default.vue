<script setup lang="ts">
/**
 * Layout par défaut : porte le curseur custom et le grain (éléments FIXES, sans
 * dépendance d'empilement) — ils persistent entre les pages du même layout.
 *
 * Le canvas WebGL, lui, vit DANS la page, à l'intérieur de `.content` : ce bloc
 * a un fond opaque (var(--bg)) qui masque le footer pendant le scroll ; le canvas
 * doit donc se trouver AU-DESSUS de ce fond (dans .content) et sous les sections
 * transparentes. S'il était monté ici (hors .content), le fond opaque de .content
 * le recouvrirait entièrement → particules invisibles.
 *
 * C'est aussi ici (point de montage unique) qu'on branche le thème clair/sombre
 * sur l'attribut <html data-theme> — voir useTheme + le script anti-flash.
 */
const { theme, persist } = useTheme()

// SSR : pose l'attribut sur <html> depuis le cookie → pas de flash au retour.
// Rendu serveur uniquement : côté client on pilote l'attribut à la main (watch),
// pour laisser le script inline anti-flash faire foi au 1er paint sans qu'unhead
// ne le réécrive pendant l'hydratation.
if (import.meta.server) useHead({ htmlAttrs: { 'data-theme': theme.value } })

// Le script inline a déjà posé data-theme avant le paint (cookie ou préférence
// système). On aligne l'état Vue dessus APRÈS l'hydratation : le faire pendant
// le setup client créait un écart avec le rendu serveur (bouton de thème figé
// sur le mauvais état en prod). Puis on garde <html> synchro + persiste.
onMounted(() => {
  const applied = document.documentElement.dataset.theme
  if (applied === 'light' || applied === 'dark') theme.value = applied
  watch(theme, (t) => {
    document.documentElement.dataset.theme = t
    persist(t)
  }, { immediate: true })
})
</script>

<template>
  <div>
    <ClientOnly>
      <CustomCursor />
    </ClientOnly>
    <GrainOverlay />
    <slot />
  </div>
</template>
