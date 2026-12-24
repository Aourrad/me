<script setup lang="ts">
import type { MediaItem } from '~/composables/useArticle'

const props = defineProps<{ items: MediaItem[]; caption?: string }>()

// Lightbox : index de l'item ouvert (null = fermé)
const open = ref<number | null>(null)
const show = (i: number) => { open.value = i }
const close = () => { open.value = null }

const onKey = (e: KeyboardEvent) => {
  if (open.value === null) return
  if (e.key === 'Escape') close()
  else if (e.key === 'ArrowRight') open.value = (open.value + 1) % props.items.length
  else if (e.key === 'ArrowLeft') open.value = (open.value - 1 + props.items.length) % props.items.length
}
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <figure class="fig bleed">
    <div class="grid" :style="{ '--cols': Math.min(items.length, items.length > 4 ? 3 : 2) }">
      <button
        v-for="(m, i) in items" :key="i" type="button" class="cell"
        data-cursor="Agrandir" @click="show(i)"
      >
        <ArticleMedia :tone="m.tone" :src="m.src" :label="m.label" ratio="4 / 3" :alt="m.caption" />
      </button>
    </div>
    <figcaption v-if="caption" class="cap mono">{{ caption }}</figcaption>

    <!-- Lightbox -->
    <Teleport to="body">
      <div v-if="open !== null" class="lb" role="dialog" aria-modal="true" @click.self="close">
        <button class="lb-close mono" type="button" aria-label="Fermer" @click="close">ESC ✕</button>
        <div class="lb-stage">
          <ArticleMedia
            :tone="items[open].tone" :src="items[open].src" :label="items[open].label"
            ratio="16 / 10" :alt="items[open].caption"
          />
          <div class="lb-meta mono">
            <span>{{ String(open + 1).padStart(2, '0') }} / {{ String(items.length).padStart(2, '0') }}</span>
            <span v-if="items[open].caption">{{ items[open].caption }}</span>
          </div>
        </div>
      </div>
    </Teleport>
  </figure>
</template>

<style scoped>
.fig { margin: var(--f6) 0; }
.grid { display: grid; grid-template-columns: repeat(var(--cols, 2), 1fr); gap: 14px; }
.cell {
  appearance: none; background: none; border: 0; padding: 0; margin: 0; cursor: pointer;
  display: block; position: relative; transition: transform .4s cubic-bezier(.16,1,.3,1), opacity .3s ease;
}
.cell:hover { transform: translateY(-3px); }
.cell:focus-visible { outline: 1px solid var(--prime); outline-offset: 4px; }
.cap { margin-top: 12px; font-size: 12px; letter-spacing: .04em; color: var(--ink-dim); display: flex; gap: 10px; }
.cap::before { content: "→"; color: var(--prime-ink); }
@media (max-width: 640px) { .grid { grid-template-columns: 1fr 1fr; } }

/* Lightbox */
.lb {
  position: fixed; inset: 0; z-index: 80; display: grid; place-items: center; padding: var(--pad-x);
  background: color-mix(in srgb, var(--bg) 82%, transparent);
  -webkit-backdrop-filter: blur(10px); backdrop-filter: blur(10px);
  animation: lbIn .3s ease;
}
@keyframes lbIn { from { opacity: 0; } to { opacity: 1; } }
.lb-stage { width: min(1000px, 100%); }
.lb-stage :deep(.media) { box-shadow: 0 40px 120px rgba(0, 0, 0, .5); }
.lb-meta {
  display: flex; justify-content: space-between; gap: 14px; margin-top: 14px;
  font-size: 12px; letter-spacing: .06em; color: var(--ink-dim);
}
.lb-close {
  position: fixed; top: var(--f4); right: var(--f4); z-index: 1;
  appearance: none; background: none; border: 1px solid var(--line); color: var(--ink);
  padding: 8px 12px; font-size: 11px; letter-spacing: .12em; cursor: pointer;
  transition: border-color .3s ease, color .3s ease;
}
.lb-close:hover { border-color: var(--prime); color: var(--prime-ink); }
@media (prefers-reduced-motion: reduce) { .lb, .cell { animation: none; transition: none; } }
</style>
