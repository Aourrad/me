<script setup lang="ts">
defineProps<{ url: string; title?: string; caption?: string }>()
</script>

<template>
  <figure class="fig bleed">
    <div class="frame">
      <!-- Chrome navigateur (zéro border-radius) -->
      <div class="chrome mono">
        <span class="dots"><i /><i /><i /></span>
        <span class="url">{{ title || url }}</span>
        <span class="live"><i />LIVE</span>
      </div>
      <div class="viewport">
        <iframe :src="url" :title="title || 'Prototype'" loading="lazy" />
      </div>
    </div>
    <figcaption v-if="caption" class="cap mono">{{ caption }}</figcaption>
  </figure>
</template>

<style scoped>
.fig { margin: var(--f6) 0; }
.frame {
  border: 1px solid var(--line); overflow: hidden;
  background: color-mix(in srgb, var(--ink) 4%, var(--bg));
  box-shadow: 0 30px 80px rgba(0, 0, 0, .28);
  transition: border-color .3s ease;
}
.chrome {
  display: flex; align-items: center; gap: 14px; padding: 10px 14px;
  border-bottom: 1px solid var(--line);
  font-size: 11px; letter-spacing: .06em; color: var(--ink-dim);
  background: color-mix(in srgb, var(--ink) 6%, var(--bg));
}
.dots { display: inline-flex; gap: 6px; }
.dots i { width: 8px; height: 8px; background: var(--line); display: block; }
.url {
  flex: 1; text-align: center; color: var(--ink-dim);
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}
.live { display: inline-flex; align-items: center; gap: 7px; color: var(--prime-ink); letter-spacing: .16em; }
.live i { width: 6px; height: 6px; background: var(--prime); box-shadow: 0 0 8px var(--prime); animation: blink 1.6s steps(1, end) infinite; }
@keyframes blink { 0%, 60% { opacity: 1; } 61%, 100% { opacity: .3; } }
.viewport { position: relative; aspect-ratio: 16 / 10; }
.viewport iframe { position: absolute; inset: 0; width: 100%; height: 100%; border: 0; display: block; }
.cap { margin-top: 12px; font-size: 12px; letter-spacing: .04em; color: var(--ink-dim); display: flex; gap: 10px; }
.cap::before { content: "→"; color: var(--prime-ink); }
@media (prefers-reduced-motion: reduce) { .live i { animation: none; } }
</style>
