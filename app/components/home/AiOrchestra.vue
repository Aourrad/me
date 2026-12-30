<script setup lang="ts">
/**
 * Scène IA : les univers d'usage, au choix. Sur ordinateur le défilement choisit l'univers ;
 * ailleurs, le clic. Toutes les fiches sont rendues (SEO, sans script).
 */
import { addScrollScene } from '~/composables/scrollScenes'
import type { AiNode } from '~~/shared/homeContent'

const props = defineProps<{ nodes: AiNode[] }>()
const smoothScroll = inject<(e: MouseEvent, target: string) => void>('smoothScroll')

const active = ref(0)
const root = ref<HTMLElement | null>(null)
// Avant le montage (ou sans scripts), aucune fiche n'est masquée.
const ready = ref(false)
const jumpToY = inject<(y: number) => void>('jumpToY')

// Même condition que l'épinglage CSS de SectionBlock.
const PIN = '(min-width: 1024px) and (min-height: 600px) and (prefers-reduced-motion: no-preference)'
function pick(i: number) {
  active.value = i
  const section = root.value?.closest('section')
  if (!section || !matchMedia(PIN).matches) return
  const top = section.getBoundingClientRect().top + scrollY
  jumpToY?.(top + (section.clientHeight - innerHeight) * ((i + 0.5) / props.nodes.length))
}

onMounted(() => {
  ready.value = true
  const section = root.value?.closest('section')
  if (!section) return
  const pinned = matchMedia(PIN)
  let last = 0
  const stop = addScrollScene(section, (p) => {
    // Hors épinglage le clic choisit : on oublie l'étape pour resynchroniser au retour.
    if (!pinned.matches) { last = -1; return }
    const i = Math.min(props.nodes.length - 1, Math.floor(p * props.nodes.length))
    // N'écrit qu'au changement d'étape : un clic n'est pas écrasé par la frame suivante.
    if (i === last) return
    // La fiche qui tient le focus va être masquée : il passe à la nouvelle étape au lieu de se perdre.
    if (root.value?.querySelector('.orc-card:focus-within')) root.value.querySelectorAll<HTMLElement>('.orc-node')[i]?.focus({ preventScroll: true })
    active.value = last = i
  })
  onBeforeUnmount(stop)
})
</script>

<template>
  <div ref="root" class="orc" data-enter style="--i: 2">
    <ol class="orc-steps">
      <li v-for="(it, i) in nodes" :key="it.k">
        <button
          type="button" class="orc-node" :class="{ on: i === active }" :aria-pressed="i === active"
          :aria-controls="`orc-p-${i}`" data-cursor="Voir" @click="pick(i)"
        >
          <span class="num mono">{{ String(i + 1).padStart(2, '0') }}</span>
          <span class="nl">{{ it.h }}</span>
        </button>
      </li>
    </ol>

    <div class="orc-panel">
      <article
        v-for="(it, i) in nodes" :id="`orc-p-${i}`" :key="it.k"
        class="orc-card" :class="{ on: i === active }" :hidden="ready && i !== active"
      >
        <div class="orc-txt">
          <span class="orc-k mono">{{ it.k }}</span>
          <h3 class="orc-h">{{ it.h }}</h3>
          <p class="orc-p">{{ it.p }}</p>
          <ul v-if="it.tags?.length" class="orc-tags mono" aria-label="Outils">
            <li v-for="t in it.tags" :key="t">{{ t }}</li>
          </ul>
        </div>

        <div class="orc-more">
          <dl>
            <template v-if="it.example"><dt class="mono">Exemple</dt><dd class="ex">{{ it.example }}</dd></template>
            <template v-if="it.benefit"><dt class="mono">Intérêt</dt><dd>{{ it.benefit }}</dd></template>
          </dl>
          <p class="orc-go">
            <NuxtLink :to="`/intelligence-artificielle#univers-${i + 1}`" :aria-label="`En savoir plus : ${it.h}`" data-cursor="Lire">En savoir plus</NuxtLink>
            <NuxtLink :to="{ path: '/contact', query: { type: 'intelligence-artificielle' } }" :aria-label="`En parler : ${it.h}`" data-cursor="Écrire">En parler</NuxtLink>
          </p>
        </div>
      </article>
    </div>

    <a class="skip-scene mono" href="#stack" data-cursor="Aller" @click="smoothScroll?.($event, '#stack')">Passer cette scène ↓</a>
  </div>
</template>

<style scoped>
.orc {
  width: 100%; text-align: left; margin-top: clamp(14px, 3vh, 44px);
  display: grid; grid-template-columns: minmax(200px, 3fr) 9fr; gap: clamp(10px, 2vh, 22px) var(--f4);
}
.sec.pin .orc { flex: 1 1 auto; min-height: 0; align-content: center; }

/* --- Étapes --- */
.orc-steps { list-style: none; display: flex; flex-direction: column; gap: 6px; }
.orc-node {
  width: 100%; display: flex; gap: 12px; align-items: baseline; text-align: left; cursor: pointer;
  padding: clamp(6px, 1.3vh, 12px) 14px; font: inherit; color: var(--muted);
  border: 1px solid var(--line); background: color-mix(in srgb, var(--bg) 82%, transparent);
  transition: border-color var(--dur-normal), color var(--dur-normal);
}
.orc-node .num { font-size: 10px; color: var(--ink-dim); }
.orc-node .nl { font-family: "Space Grotesk", sans-serif; font-size: 15px; font-weight: 600; line-height: 1.2; }
.orc-node:hover, .orc-node.on { border-color: var(--prime); color: var(--ink); }
.orc-node.on { box-shadow: 0 0 0 1px var(--prime); }
.orc-node.on .num { color: var(--prime-ink); }
.orc-node:focus-visible { outline: 1px solid var(--prime); outline-offset: 4px; }

/* --- Fiche --- */
.orc-panel { display: grid; min-width: 0; border: 1px solid var(--line); background: color-mix(in srgb, var(--bg) 88%, transparent); }
.orc-card { display: grid; grid-template-columns: 5fr 7fr; gap: var(--f4); padding: clamp(14px, 2.4vh, 28px); }
.orc-card[hidden] { display: none; }
.orc-txt { display: flex; flex-direction: column; gap: 10px; align-self: center; }
.orc-k { font-size: 11px; letter-spacing: .18em; text-transform: uppercase; color: var(--iris-soft); }
.orc-h { font-family: "Space Grotesk", sans-serif; font-size: clamp(20px, 2.8vh, 28px); font-weight: 600; letter-spacing: -.02em; color: var(--ink); }
.orc-p { font-size: 15px; line-height: 1.6; color: var(--muted); max-width: 40ch; }
.orc-tags { list-style: none; display: flex; flex-wrap: wrap; gap: 6px; }
.orc-tags li {
  font-size: 10px; letter-spacing: .12em; text-transform: uppercase; color: var(--prime-ink);
  border: 1px solid color-mix(in srgb, var(--prime) 35%, transparent); padding: 3px 7px;
}

.orc-more {
  display: flex; flex-direction: column; justify-content: center; gap: clamp(12px, 2vh, 22px); min-width: 0;
  padding-left: var(--f4); border-left: 1px solid var(--line);
}
.orc-more dt { font-size: 11px; letter-spacing: .18em; text-transform: uppercase; color: var(--muted); margin-bottom: 6px; }
.orc-more dd { font-size: 15px; line-height: 1.55; color: var(--ink); }
.orc-more dd + dt { margin-top: clamp(10px, 1.8vh, 20px); }
.orc-more .ex { padding: 10px 14px; border: 1px solid var(--prime); font-weight: 500; }
.orc-go { display: flex; flex-wrap: wrap; gap: 4px var(--f4); font-size: 14px; }
.orc-go a { color: var(--ink); padding: 5px 0; text-decoration: underline; text-decoration-color: var(--prime); text-underline-offset: 4px; }
.orc-go a:focus-visible { outline: 1px solid var(--prime); outline-offset: 4px; }
.skip-scene { grid-column: 1 / -1; justify-self: end; }

@media (prefers-reduced-motion: no-preference) {
  .orc-card.on { animation: orcIn .5s var(--ease-out); }
}
@keyframes orcIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }

@media (max-width: 1023px), (max-height: 599px), (prefers-reduced-motion: reduce), (scripting: none) {
  .skip-scene { display: none; }
}
@media (max-width: 1023px) {
  .orc-card { grid-template-columns: 1fr; }
  .orc-more { padding-left: 0; border-left: 0; padding-top: 12px; border-top: 1px solid var(--line); }
}
@media (max-width: 860px) {
  .orc { grid-template-columns: 1fr; }
  .orc-steps { flex-direction: row; flex-wrap: wrap; }
  .orc-node { width: auto; min-height: 40px; }
}
</style>
