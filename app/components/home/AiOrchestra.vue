<script setup lang="ts">
/**
 * Scène IA : une question traverse les étapes (recherche, réponse, sources, mesure),
 * avec le schéma d'architecture correspondant. Sur ordinateur le défilement choisit
 * l'étape ; ailleurs, le clic. Toutes les fiches sont rendues (SEO, sans script).
 */
import { addScrollScene } from '~/composables/scrollScenes'

type Item = { k: string, h: string, p: string, tags?: string[] }
const props = defineProps<{ hub: Item, nodes: Item[] }>()
const smoothScroll = inject<(e: MouseEvent, target: string) => void>('smoothScroll')

const all = computed(() => [props.hub, ...props.nodes])
const active = ref(0)
const root = ref<HTMLElement | null>(null)
// Avant le montage (ou sans scripts), aucune fiche n'est masquée.
const ready = ref(false)
const jumpToY = inject<(y: number) => void>('jumpToY')

// Illustrations par position ; au-delà des quatre prévues, visuel générique.
const KINDS = ['ask', 'search', 'answer', 'cite', 'measure']
const kind = (i: number) => KINDS[i] ?? 'other'
const ARCH = [
  { n: 'Documents', t: 'vos fichiers', on: ['search'] },
  { n: 'Index', t: 'LightRAG', on: ['search'] },
  { n: 'Recherche', t: 'passages utiles', on: ['ask', 'search'] },
  { n: 'Modèle', t: 'LiteLLM', on: ['answer', 'measure'] },
  { n: 'Réponse citée', t: 'avec ses sources', on: ['cite'] },
]
const SOURCES = ['Guide des accès, rubrique « Mes applications »', 'Charte d’utilisation, chapitre « Validation »']

// Même condition que l'épinglage CSS de SectionBlock.
const PIN = '(min-width: 1024px) and (min-height: 600px) and (prefers-reduced-motion: no-preference)'
function pick(i: number) {
  active.value = i
  const section = root.value?.closest('section')
  if (!section || !matchMedia(PIN).matches) return
  const top = section.getBoundingClientRect().top + scrollY
  jumpToY?.(top + (section.clientHeight - innerHeight) * ((i + 0.5) / all.value.length))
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
    const i = Math.min(all.value.length - 1, Math.floor(p * all.value.length))
    // N'écrit qu'au changement d'étape : un clic n'est pas écrasé par la frame suivante.
    if (i !== last) active.value = last = i
  })
  onBeforeUnmount(stop)
})
</script>

<template>
  <div ref="root" class="orc" data-enter style="--i: 2">
    <ol class="orc-steps">
      <li v-for="(it, i) in all" :key="it.k" :class="{ done: i < active }">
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
        v-for="(it, i) in all" :id="`orc-p-${i}`" :key="it.k"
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

        <figure class="orc-demo" :class="kind(i)">
          <figcaption class="mono">Exemple</figcaption>
          <p class="q">Comment demander un nouvel accès au portail ?</p>
          <ul v-if="kind(i) === 'search'" class="passages">
            <li>Le portail réunit plusieurs applications.</li>
            <li class="hit"><mark>La demande d’accès se fait depuis le profil, rubrique « Mes applications ».</mark></li>
            <li class="hit"><mark>Un responsable valide la demande avant l’ouverture.</mark></li>
          </ul>
          <p v-else-if="kind(i) === 'answer'" class="answer typed">
            La demande se fait depuis votre profil, rubrique « Mes applications ». Un responsable la valide ensuite.
          </p>
          <template v-else-if="kind(i) === 'cite'">
            <p class="answer">
              La demande se fait depuis votre profil, rubrique « Mes applications ».<sup>[1]</sup>
              Un responsable la valide ensuite.<sup>[2]</sup>
            </p>
            <ol class="sources">
              <li v-for="(src, n) in SOURCES" :key="src"><span class="mono">[{{ n + 1 }}]</span> {{ src }}</li>
            </ol>
          </template>
          <dl v-else-if="kind(i) === 'measure'" class="measures">
            <template v-for="m in [{ n: 'Temps de réponse', a: 0.8, b: 0.45 }, { n: 'Coût par requête', a: 0.35, b: 0.7 }]" :key="m.n">
              <dt class="mono">{{ m.n }}</dt>
              <dd><span>Réglage A</span><i :style="`--w:${m.a}`" /></dd>
              <dd><span>Réglage B</span><i :style="`--w:${m.b}`" /></dd>
            </template>
          </dl>
          <div v-else-if="kind(i) === 'other'" class="lines" aria-hidden="true"><i /><i /><i /></div>
        </figure>
      </article>
    </div>

    <ol class="arch" aria-label="Architecture, du document à la réponse">
      <li v-for="a in ARCH" :key="a.n" :class="{ on: a.on.includes(kind(active)) }">
        <b>{{ a.n }}</b><span class="mono">{{ a.t }}</span>
      </li>
    </ol>
    <a class="skip-scene mono" href="#stack" data-cursor="Aller" @click="smoothScroll?.($event, '#stack')">Passer cette scène ↓</a>
  </div>
</template>

<style scoped>
.orc {
  width: 100%; text-align: left; margin-top: clamp(14px, 3vh, 44px);
  display: grid; grid-template-columns: minmax(200px, 3fr) 9fr; gap: clamp(10px, 2vh, 22px) var(--f4);
  grid-template-rows: auto auto auto;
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
.orc-steps li.done .orc-node { border-color: color-mix(in srgb, var(--prime) 45%, transparent); }
.orc-node:hover, .orc-node.on { border-color: var(--prime); color: var(--ink); }
.orc-node.on { box-shadow: 0 0 0 1px var(--prime); }
.orc-node.on .num { color: var(--prime-ink); }
.orc-node:focus-visible { outline: 1px solid var(--prime); outline-offset: 4px; }

/* --- Fiche + illustration --- */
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

.orc-demo {
  display: flex; flex-direction: column; justify-content: center; gap: 10px; min-width: 0;
  padding-left: var(--f4); border-left: 1px solid var(--line); font-size: 13.5px; line-height: 1.5; color: var(--muted);
}
.orc-demo figcaption { font-size: 10px; letter-spacing: .2em; text-transform: uppercase; color: var(--ink-dim); }
.q { align-self: flex-start; padding: 8px 12px; border: 1px solid var(--prime); color: var(--ink); font-weight: 600; }
.passages, .sources { list-style: none; display: flex; flex-direction: column; gap: 6px; }
.passages li { padding-left: 10px; border-left: 2px solid var(--line); }
.passages .hit { border-left-color: var(--prime); color: var(--ink); }
.passages mark { color: inherit; background: color-mix(in srgb, var(--prime) 18%, transparent); }
.answer { color: var(--ink); }
.answer sup { color: var(--prime-ink); margin-right: 4px; }
.sources li { padding: 6px 10px; border: 1px solid var(--line); }
.sources span { color: var(--prime-ink); }
.measures { display: grid; gap: 6px; }
.measures dt { font-size: 10px; letter-spacing: .14em; text-transform: uppercase; color: var(--ink-dim); margin-top: 6px; }
.measures dd { display: grid; grid-template-columns: 8em 1fr; align-items: center; gap: 10px; }
.measures i { height: 8px; width: calc(var(--w) * 100%); background: var(--prime); transform-origin: left; }
.lines { display: flex; flex-direction: column; gap: 8px; }
.lines i { height: 8px; background: color-mix(in srgb, var(--ink-dim) 30%, transparent); }
.lines i:nth-child(2) { width: 80%; }
.lines i:nth-child(3) { width: 55%; }

/* --- Architecture --- */
.arch { grid-column: 1 / -1; list-style: none; display: grid; grid-template-columns: repeat(5, 1fr); gap: 22px; }
.arch li {
  position: relative; display: flex; flex-direction: column; gap: 2px; min-width: 0;
  padding: clamp(6px, 1.2vh, 12px) 10px; border: 1px solid var(--line);
  background: color-mix(in srgb, var(--bg) 82%, transparent);
  transition: border-color var(--dur-normal), box-shadow var(--dur-normal);
}
.arch li + li::before { content: "→"; position: absolute; right: calc(100% + 5px); top: 50%; translate: 0 -50%; color: var(--ink-dim); }
.arch li.on { border-color: var(--prime); box-shadow: 0 0 0 1px var(--prime), 0 0 24px color-mix(in srgb, var(--prime) 25%, transparent); }
.arch b { font-family: "Space Grotesk", sans-serif; font-size: 14px; color: var(--ink); }
.arch span { font-size: 9.5px; letter-spacing: .1em; text-transform: uppercase; color: var(--ink-dim); }
.skip-scene { grid-column: 1 / -1; justify-self: end; }

@media (prefers-reduced-motion: no-preference) {
  .orc-card.on { animation: orcIn .5s var(--ease-out); }
  .orc-card.on .passages mark { animation: fadeMark .5s .4s both; }
  .orc-card.on .typed { animation: typeIn 1.4s linear both; }
  .orc-card.on .sources li { animation: orcIn .5s .3s var(--ease-out) both; }
  .orc-card.on .measures i { animation: grow .8s var(--ease-out) both; }
}
@keyframes orcIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
@keyframes fadeMark { from { background-color: transparent; } }
@keyframes typeIn { from { clip-path: inset(0 0 100% 0); } to { clip-path: inset(0); } }
@keyframes grow { from { transform: scaleX(0); } }

/* Sans script : les fiches, toutes visibles, se suivent sans schéma mis en avant. */
@media (scripting: none) {
  .arch li.on { box-shadow: none; }
}
@media (max-width: 1023px), (max-height: 599px), (prefers-reduced-motion: reduce), (scripting: none) {
  .skip-scene { display: none; }
}
@media (max-width: 1023px) {
  .orc-card { grid-template-columns: 1fr; }
  .orc-demo { padding-left: 0; border-left: 0; padding-top: 12px; border-top: 1px solid var(--line); }
}
@media (max-width: 860px) {
  .orc { grid-template-columns: 1fr; }
  .orc-steps { flex-direction: row; flex-wrap: wrap; }
  .orc-node { width: auto; min-height: 40px; }
  .arch { grid-template-columns: 1fr; gap: 20px; }
  .arch li + li::before { content: "↓"; right: auto; left: 12px; top: auto; bottom: calc(100% + 1px); translate: none; }
}
</style>
