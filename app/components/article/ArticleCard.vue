<script setup lang="ts">
import { formatDate, type Article } from '~/composables/useArticle'

defineProps<{ article: Article }>()
</script>

<template>
  <NuxtLink class="acard" :to="`/articles/${article.slug}`" data-cursor="Lire">
    <div class="thumb">
      <ArticleMedia :tone="article.cover.tone" :src="article.cover.src" :label="article.cover.label" ratio="16 / 10" />
    </div>
    <div class="body">
      <span class="kicker mono">{{ article.category?.label ?? article.kicker }}</span>
      <h3 class="title">{{ article.title }}</h3>
      <p class="excerpt">{{ article.excerpt }}</p>
      <span class="meta mono">{{ formatDate(article.date) }} · {{ article.readingTime }} min</span>
    </div>
    <span class="arrow" aria-hidden="true">→</span>
  </NuxtLink>
</template>

<style scoped>
.acard {
  position: relative; display: flex; flex-direction: column; text-decoration: none; color: inherit;
  border: 1px solid var(--line); overflow: hidden; background: color-mix(in srgb, var(--ink) 3%, var(--bg));
  transition: border-color .35s ease, transform .45s cubic-bezier(.16,1,.3,1);
}
.acard:hover { border-color: var(--prime); transform: translateY(-4px); }
.acard:focus-visible { outline: 1px solid var(--prime); outline-offset: 3px; }
.thumb :deep(.media) { border: 0; border-bottom: 1px solid var(--line); }
.body { padding: var(--f4); display: flex; flex-direction: column; gap: 10px; flex: 1; }
.kicker { font-size: 10px; letter-spacing: .22em; text-transform: uppercase; color: var(--iris-soft); }
.title {
  font-family: "Space Grotesk", sans-serif; font-weight: 600; letter-spacing: -.01em;
  font-size: clamp(19px, 2vw, 23px); line-height: 1.15; color: var(--ink);
}
.excerpt { font-size: 14px; line-height: 1.6; color: var(--muted); }
.meta { margin-top: auto; padding-top: 8px; font-size: 11px; letter-spacing: .08em; color: var(--ink-dim); }
.arrow {
  position: absolute; top: var(--f4); right: var(--f4); color: var(--prime-ink);
  font-size: 16px; opacity: 0; transform: translate(-4px, 4px); transition: opacity .3s ease, transform .35s cubic-bezier(.16,1,.3,1);
}
.acard:hover .arrow { opacity: 1; transform: none; }
@media (prefers-reduced-motion: reduce) { .acard, .arrow { transition: none; } }
</style>
