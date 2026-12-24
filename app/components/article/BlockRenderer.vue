<script setup lang="ts">
import type { ArticleBlock } from '~/composables/useArticle'

/**
 * Mappe une liste de blocs typés sur leurs composants (contrat CMS).
 * Prose (heading/paragraph/quote/list) rendue en ligne à largeur de lecture ;
 * médias (image/gallery/schema/prototype) délégués et plus larges.
 *
 * NB : `v-html` est réservé au contenu de confiance (mock / CMS assaini côté API).
 */
defineProps<{ blocks: ArticleBlock[] }>()
</script>

<template>
  <div class="blocks">
    <template v-for="(b, i) in blocks" :key="i">
      <h2 v-if="b.type === 'heading' && (b.level ?? 2) === 2" class="h2">{{ b.text }}</h2>
      <h3 v-else-if="b.type === 'heading'" class="h3">{{ b.text }}</h3>

      <!-- eslint-disable-next-line vue/no-v-html -->
      <p v-else-if="b.type === 'paragraph'" class="p" v-html="b.html" />

      <blockquote v-else-if="b.type === 'quote'" class="quote">
        <p>{{ b.text }}</p>
        <cite v-if="b.cite" class="mono">{{ b.cite }}</cite>
      </blockquote>

      <ul v-else-if="b.type === 'list'" class="ul">
        <li v-for="(it, j) in b.items" :key="j">{{ it }}</li>
      </ul>

      <ArticleImage
        v-else-if="b.type === 'image'"
        :tone="b.tone" :src="b.src" :label="b.label" :caption="b.caption" :ratio="b.ratio"
      />
      <ArticleGallery v-else-if="b.type === 'gallery'" :items="b.items" :caption="b.caption" />
      <ArticleSchema v-else-if="b.type === 'schema'" :caption="b.caption" />
      <ArticlePrototype
        v-else-if="b.type === 'prototype'"
        :url="b.url" :title="b.title" :caption="b.caption"
      />
    </template>
  </div>
</template>

<style scoped>
.blocks { display: block; }
/* Colonne de lecture : la prose reste étroite (mesure confortable), les médias
   occupent toute la largeur du conteneur (rythme). */
.h2, .h3, .p, .quote, .ul { max-width: 68ch; margin-left: auto; margin-right: auto; }

.h2 {
  font-family: "Space Grotesk", sans-serif; font-weight: 600; letter-spacing: -.02em;
  font-size: clamp(24px, 3vw, 34px); line-height: 1.15; color: var(--ink);
  margin: var(--f6) auto var(--f4);
}
.h3 {
  font-family: "Space Grotesk", sans-serif; font-weight: 600; letter-spacing: -.01em;
  font-size: clamp(19px, 2.2vw, 23px); color: var(--ink); margin: var(--f5) auto var(--f4);
}
.p {
  font-size: clamp(16px, 1.25vw, 19px); line-height: 1.75; margin: 0 auto var(--f4);
  color: color-mix(in srgb, var(--ink) 82%, var(--bg));
}
.p :deep(strong) { color: var(--ink); font-weight: 600; }
.p :deep(em) { font-style: italic; }
.p :deep(a) { color: var(--prime-ink); text-decoration: none; border-bottom: 1px solid color-mix(in srgb, var(--prime) 40%, transparent); }
.p :deep(a:hover) { border-bottom-color: var(--prime); }
.p :deep(code) {
  font-family: "Geist Mono", monospace; font-size: .88em; padding: 2px 6px;
  background: color-mix(in srgb, var(--ink) 8%, var(--bg)); color: var(--prime-2);
}
.quote {
  margin: var(--f6) auto; padding-left: var(--f4); border-left: 2px solid var(--iris);
}
.quote p {
  font-family: "Space Grotesk", sans-serif; font-weight: 500; letter-spacing: -.01em;
  font-size: clamp(20px, 2.4vw, 27px); line-height: 1.35; color: var(--ink);
}
.quote cite {
  display: block; margin-top: 14px; font-style: normal; font-size: 12px;
  letter-spacing: .12em; text-transform: uppercase; color: var(--iris);
}
.ul { list-style: none; margin: 0 auto var(--f4); padding: 0; }
.ul li {
  position: relative; padding-left: 22px; margin-bottom: 12px;
  font-size: clamp(16px, 1.25vw, 19px); line-height: 1.6; color: color-mix(in srgb, var(--ink) 82%, var(--bg));
}
.ul li::before { content: ""; position: absolute; left: 0; top: .62em; width: 7px; height: 7px; background: var(--prime); }
</style>
