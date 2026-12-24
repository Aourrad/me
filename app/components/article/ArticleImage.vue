<script setup lang="ts">
import type { Tone } from '~/composables/useArticle'

defineProps<{
  tone?: Tone
  src?: string
  label?: string
  caption?: string
  ratio?: string
}>()
</script>

<template>
  <figure class="fig bleed">
    <ArticleMedia :tone="tone" :src="src" :label="label" :ratio="ratio" :alt="caption" />
    <figcaption v-if="caption" class="cap mono">{{ caption }}</figcaption>
  </figure>
</template>

<style scoped>
.fig { margin: var(--f6) 0; }
.cap {
  margin-top: 12px; font-size: 12px; letter-spacing: .04em; color: var(--ink-dim);
  display: flex; align-items: baseline; gap: 10px;
}
.cap::before { content: "→"; color: var(--prime-ink); }
</style>
