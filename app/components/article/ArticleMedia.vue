<script setup lang="ts">
import { toneVar, type Tone } from '~/composables/useArticle'

/**
 * Tuile média : soit une vraie image (`src`, CMS), soit un placeholder « on-brand »
 * (aurora teintée + grille blueprint + étiquette mono). Suit le thème.
 */
const props = withDefaults(defineProps<{
  tone?: Tone
  src?: string
  label?: string
  alt?: string
  ratio?: string
}>(), { tone: 'prime', ratio: '16 / 10' })
</script>

<template>
  <div class="media" :style="{ '--tone': toneVar(props.tone), aspectRatio: props.ratio }">
    <img v-if="props.src" :src="props.src" :alt="props.alt || ''" loading="lazy">
    <template v-else>
      <span class="tag mono">{{ props.label || 'VISUEL' }}</span>
      <span class="corner tl" /><span class="corner tr" />
      <span class="corner bl" /><span class="corner br" />
    </template>
  </div>
</template>

<style scoped>
.media {
  position: relative; overflow: hidden; width: 100%; display: block;
  border: 1px solid var(--line);
  background:
    radial-gradient(120% 150% at 16% 0%, color-mix(in srgb, var(--tone) 42%, transparent), transparent 58%),
    radial-gradient(130% 150% at 100% 100%, color-mix(in srgb, var(--tone) 22%, transparent), transparent 55%),
    color-mix(in srgb, var(--ink) 5%, var(--bg));
  transition: background .4s ease, border-color .3s ease;
}
.media img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; display: block; }
/* Grille blueprint discrète */
.media::after {
  content: ""; position: absolute; inset: 0; pointer-events: none; opacity: .5;
  background-image:
    linear-gradient(color-mix(in srgb, var(--ink) 8%, transparent) 1px, transparent 1px),
    linear-gradient(90deg, color-mix(in srgb, var(--ink) 8%, transparent) 1px, transparent 1px);
  background-size: 28px 28px;
}
.tag {
  position: absolute; left: 14px; bottom: 12px; z-index: 1;
  display: inline-flex; align-items: center; gap: 8px;
  font-size: 10px; letter-spacing: .24em; text-transform: uppercase; color: var(--ink-dim);
}
.tag::before { content: ""; width: 6px; height: 6px; background: var(--tone); box-shadow: 0 0 8px var(--tone); }
/* Coins « réticule » (zéro border-radius) */
.corner { position: absolute; width: 12px; height: 12px; z-index: 1; opacity: .55; }
.corner::before, .corner::after { content: ""; position: absolute; background: var(--tone); }
.corner::before { width: 100%; height: 1px; }
.corner::after { height: 100%; width: 1px; }
.tl { top: 10px; left: 10px; } .tl::before { top: 0; left: 0; } .tl::after { top: 0; left: 0; }
.tr { top: 10px; right: 10px; } .tr::before { top: 0; right: 0; } .tr::after { top: 0; right: 0; }
.bl { bottom: 10px; left: 10px; } .bl::before { bottom: 0; left: 0; } .bl::after { bottom: 0; left: 0; }
.br { bottom: 10px; right: 10px; } .br::before { bottom: 0; right: 0; } .br::after { bottom: 0; right: 0; }
</style>
