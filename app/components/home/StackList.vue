<script setup lang="ts">
/** Outils : cartes toujours lisibles ; une seule est mise en évidence à la fois. */
import { stackTool } from '~/utils/stack'

const props = defineProps<{ items: { k: string, d: string, plain?: string }[] }>()
const tools = computed(() => props.items.map(t => stackTool(t.k)))
const hovered = ref<number | null>(null)
const focused = ref<number | null>(null)
const selected = ref<number | null>(null)
// Le survol, puis le focus, puis le choix : en sortir restaure le niveau suivant.
const current = computed(() => hovered.value ?? focused.value ?? selected.value)
// Le clavier reprend la main sur un pointeur immobile ; `mousemove` et non `mouseenter`, que le défilement déclenche.
const onFocus = (i: number) => { focused.value = i; hovered.value = null }
</script>

<template>
  <ul class="trust">
    <li
      v-for="(t, i) in items" :key="t.k" class="trust-i" :class="{ on: current === i }"
      data-enter :style="{ '--i': i + 1 }" @mousemove="hovered = i" @mouseleave="hovered = null"
    >
      <button type="button" class="trust-b" :aria-pressed="selected === i" @focus="onFocus(i)" @blur="focused = null" @click="selected = i">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path :d="tools[i]!.icon" /></svg>
        <span class="trust-k mono">{{ t.k }}</span>
        <span class="trust-d">{{ t.d }}</span>
        <span v-if="t.plain" class="trust-p"><b class="mono">En clair</b> {{ t.plain }}</span>
      </button>
    </li>
  </ul>
</template>

<style scoped>
.trust {
  list-style: none; display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 240px), 1fr));
  gap: var(--f4); margin-top: var(--f5); text-align: left; width: 100%;
  --trust-ink: var(--panel-ink, var(--ink)); --trust-muted: var(--panel-trust, var(--muted));
  --trust-accent: var(--panel-accent, var(--prime-ink));
}
.trust-i {
  display: flex; border: 1px solid var(--line); color: var(--trust-muted);
  transition: border-color var(--dur-normal), box-shadow var(--dur-normal);
}
.trust-b {
  flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 8px; padding: clamp(14px, 2vh, 22px);
  font: inherit; color: inherit; text-align: left; background: none; border: 0; cursor: pointer;
}
.trust-i svg { width: 24px; height: 24px; fill: none; stroke: var(--trust-accent); stroke-width: 1.5; }
.trust-k { font-size: 12px; letter-spacing: .2em; text-transform: uppercase; color: var(--trust-ink); }
.trust-d { font-size: 14px; line-height: 1.5; }
.trust-p { font-size: 13px; line-height: 1.5; padding-top: 8px; border-top: 1px solid var(--line); color: var(--trust-ink); }
.trust-p b { display: block; font-size: 9.5px; letter-spacing: .18em; text-transform: uppercase; color: var(--trust-accent); font-weight: 500; }
.trust-b:focus-visible { outline: 1px solid var(--trust-accent); outline-offset: 5px; }
.trust-i.on { border-color: var(--trust-accent); box-shadow: inset 0 0 0 1px var(--trust-accent); }
@media (prefers-reduced-motion: reduce) { .trust-i { transition: none; } }
</style>
