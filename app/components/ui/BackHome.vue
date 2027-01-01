<script setup lang="ts">
import { homeReturn } from '~/utils/homeOrigin'

/** Lien de retour vers l'accueil, à l'endroit quitté (useHomeOrigin). */
function ask(e: MouseEvent) {
  if (!(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button)) homeReturn.asked = true
}
</script>

<template>
  <NuxtLink to="/" @click="ask"><slot>← Accueil</slot></NuxtLink>
</template>
