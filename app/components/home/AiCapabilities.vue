<script setup lang="ts">
/**
 * Section IA : grille de compétences (assistants, agents, orchestration, outils).
 * Tuiles révélées en cascade à l'entrée dans le viewport ; statiques en
 * prefers-reduced-motion (le CSS les affiche d'emblée).
 */
defineProps<{ items: { k: string, h: string, p: string, tags?: string[] }[] }>()
const root = ref<HTMLElement | null>(null)
const revealed = ref(false)

onMounted(() => {
  if (!root.value) return
  const io = new IntersectionObserver((es, ob) => {
    es.forEach(e => { if (e.isIntersecting) { revealed.value = true; ob.disconnect() } })
  }, { threshold: 0.15 })
  io.observe(root.value)
  onBeforeUnmount(() => io.disconnect())
})
</script>

<template>
  <ul ref="root" class="ai" :class="{ in: revealed }">
    <li v-for="(it, i) in items" :key="it.k" class="ai-t" :style="`--i:${i}`">
      <span class="ai-k mono">{{ it.k }}</span>
      <h3 class="ai-h">{{ it.h }}</h3>
      <p class="ai-p">{{ it.p }}</p>
      <ul v-if="it.tags?.length" class="ai-tags mono" aria-label="Outils">
        <li v-for="t in it.tags" :key="t">{{ t }}</li>
      </ul>
    </li>
  </ul>
</template>

<style scoped>
/* Pleine largeur de contenu (même gouttière que les autres sections). */
.ai {
  list-style: none; display: grid; grid-template-columns: repeat(3, 1fr);
  gap: var(--f4); width: 100%; margin-top: var(--f6); text-align: left;
}
@media (max-width: 1100px) { .ai { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 640px) { .ai { grid-template-columns: 1fr; } }

/* Tuile « verre » : mêmes codes que les cartes projets (zéro border-radius). */
.ai-t {
  position: relative; display: flex; flex-direction: column; gap: 10px;
  padding: var(--f5) var(--f4) var(--f4);
  border: 1px solid var(--line); overflow: hidden;
  background: linear-gradient(160deg, rgba(108, 75, 255, .12), rgba(16, 19, 26, .72));
  -webkit-backdrop-filter: blur(8px); backdrop-filter: blur(8px);
  transition: border-color .3s, transform .5s cubic-bezier(.16,1,.3,1), opacity .6s cubic-bezier(.16,1,.3,1);
}
:root[data-theme="light"] .ai-t {
  background: linear-gradient(160deg, rgba(90, 56, 240, .08), rgba(255, 255, 255, .7));
}
/* Filet d'accent qui se trace au survol (haut de tuile) */
.ai-t::before {
  content: ""; position: absolute; top: 0; left: 0; height: 1px; width: 100%;
  background: linear-gradient(90deg, var(--prime), var(--iris-soft));
  transform: scaleX(0); transform-origin: left; transition: transform .5s cubic-bezier(.16,1,.3,1);
}
.ai-t:hover { border-color: var(--iris-soft); }
.ai-t:hover::before { transform: scaleX(1); }

.ai-k { font-size: 11px; letter-spacing: .18em; text-transform: uppercase; color: var(--iris-soft); }
.ai-h { font-family: "Space Grotesk", sans-serif; font-size: 20px; font-weight: 600; letter-spacing: -.01em; color: var(--ink); }
.ai-p { font-size: 14px; line-height: 1.6; color: var(--muted); }
.ai-tags { list-style: none; display: flex; flex-wrap: wrap; gap: 6px; margin-top: auto; padding-top: 6px; }
.ai-tags li {
  font-size: 10px; letter-spacing: .12em; text-transform: uppercase; color: var(--prime);
  border: 1px solid color-mix(in srgb, var(--prime) 35%, transparent); padding: 3px 7px;
}

/* Révélation en cascade : état initial masqué seulement si les animations sont permises. */
@media (prefers-reduced-motion: no-preference) {
  .ai-t { opacity: 0; transform: translateY(18px); }
  .ai.in .ai-t { opacity: 1; transform: none; transition-delay: calc(var(--i) * 70ms); }
  .ai.in .ai-t:hover { transition-delay: 0s; }
}
@media (prefers-reduced-motion: reduce) {
  .ai-t, .ai-t::before { transition: none; }
}
</style>
