<script setup lang="ts">
/**
 * Section IA en « carte d'orchestration » : l'orchestrateur au centre, relié
 * aux briques (assistants, agents, harness, MCP, passerelle) par des liens.
 * Tient dans UN écran par construction : schéma + panneau de détail du nœud
 * actif (les autres descriptions restent dans le DOM, masquées → SEO).
 *
 * Animation : liens tracés à l'apparition, impulsion qui court vers le nœud
 * actif, défilement automatique des nœuds tant que l'utilisateur n'interagit
 * pas. Tout est coupé en prefers-reduced-motion (pas d'autoplay, pas de tracé).
 */
type Item = { k: string, h: string, p: string, tags?: string[] }
const props = defineProps<{ hub: Item, nodes: Item[] }>()

// 0 = orchestrateur (centre), 1..n = nœuds périphériques
const all = computed(() => [props.hub, ...props.nodes])
const active = ref(0)
const revealed = ref(false)
const root = ref<HTMLElement | null>(null)

// Nœuds répartis sur une ellipse autour du centre (en % de la zone schéma),
// le premier en haut, sens horaire.
const pos = computed(() => props.nodes.map((_, i) => {
  const a = -Math.PI / 2 + (i * 2 * Math.PI) / props.nodes.length
  return { x: 50 + Math.cos(a) * 38, y: 50 + Math.sin(a) * 38 }
}))

let timer: ReturnType<typeof setInterval> | undefined
const stopAuto = () => { if (timer) { clearInterval(timer); timer = undefined } }
function pick(i: number) { stopAuto(); active.value = i }

onMounted(() => {
  if (!root.value) return
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  let inView = false
  // Suspendue au survol et au focus ; définitivement après un choix (pick).
  const el = root.value
  let hover = false
  const over = () => { hover = true }, out = () => { hover = false }
  el.addEventListener('pointerenter', over)
  el.addEventListener('pointerleave', out)
  const io = new IntersectionObserver((es) => {
    es.forEach((e) => {
      inView = e.isIntersecting
      if (inView) revealed.value = true
    })
  }, { threshold: 0.3 })
  io.observe(root.value)
  // Autoplay : avance d'un nœud toutes les 4 s quand la section est visible.
  if (!reduce) timer = setInterval(() => { if (inView && !hover && !el.contains(document.activeElement)) active.value = (active.value + 1) % all.value.length }, 4000)
  onBeforeUnmount(() => {
    io.disconnect(); stopAuto()
    el.removeEventListener('pointerenter', over); el.removeEventListener('pointerleave', out)
  })
})
</script>

<template>
  <div ref="root" class="orc" :class="{ in: revealed }" data-enter style="--i: 2">
    <!-- Panneau de détail : toutes les fiches sont rendues (SEO), une seule visible -->
    <div class="orc-panel" aria-live="polite">
      <article
        v-for="(it, i) in all" :id="`orc-p-${i}`" :key="it.k"
        class="orc-card" :class="{ on: i === active }" :hidden="i !== active"
      >
        <span class="orc-k mono">{{ it.k }}</span>
        <h3 class="orc-h">{{ it.h }}</h3>
        <p class="orc-p">{{ it.p }}</p>
        <ul v-if="it.tags?.length" class="orc-tags mono" aria-label="Outils">
          <li v-for="t in it.tags" :key="t">{{ t }}</li>
        </ul>
      </article>
      <div class="orc-step mono" aria-hidden="true">
        {{ String(active + 1).padStart(2, '0') }} / {{ String(all.length).padStart(2, '0') }}
      </div>
    </div>

    <!-- Schéma : liens SVG (décoratifs) + nœuds HTML (boutons accessibles) -->
    <div class="orc-map">
      <svg class="orc-links" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <line
          v-for="(p, i) in pos" :key="i" x1="50" y1="50" :x2="p.x" :y2="p.y"
          class="lnk" :class="{ on: active === i + 1 }" :style="`--i:${i}`" pathLength="100"
        />
        <line
          v-for="(p, i) in pos" :key="`pulse-${i}`" x1="50" y1="50" :x2="p.x" :y2="p.y"
          class="pulse" :class="{ on: active === i + 1 || active === 0 }" pathLength="100"
        />
      </svg>

      <button
        type="button" class="orc-node hub" :class="{ on: active === 0 }"
        :aria-pressed="active === 0" aria-controls="orc-p-0" data-cursor="Voir"
        style="left:50%;top:50%" @click="pick(0)" @focus="pick(0)"
      >
        <span class="nl">{{ hub.h }}</span>
        <span v-if="hub.tags?.length" class="ns mono">{{ hub.tags.join(' · ') }}</span>
      </button>
      <button
        v-for="(n, i) in nodes" :key="n.k" type="button" class="orc-node"
        :class="{ on: active === i + 1 }" :aria-pressed="active === i + 1" :aria-controls="`orc-p-${i + 1}`"
        :style="`left:${pos[i]!.x}%;top:${pos[i]!.y}%;--i:${i}`" data-cursor="Voir"
        @click="pick(i + 1)" @focus="pick(i + 1)" @mouseenter="pick(i + 1)"
      >
        <span class="nl">{{ n.h }}</span>
        <span v-if="n.tags?.length" class="ns mono">{{ n.tags.join(' · ') }}</span>
      </button>
    </div>
  </div>
</template>

<style scoped>
/* Occupe la hauteur restante de la section (#ia, hauteur = écran). */
.orc {
  flex: 1 1 auto; min-height: 0; width: 100%; text-align: left;
  display: grid; grid-template-columns: minmax(260px, 4fr) 7fr; gap: var(--f5);
  margin-top: clamp(14px, 3vh, 44px);
}

/* --- Panneau de détail : filet vertical + texte (esprit éditorial) --- */
.orc-panel { position: relative; align-self: center; padding-left: var(--f4); border-left: 1px solid var(--line); }
.orc-card { display: flex; flex-direction: column; gap: 10px; }
.orc-card[hidden] { display: none; }
.orc-k { font-size: 11px; letter-spacing: .18em; text-transform: uppercase; color: var(--iris-soft); }
.orc-h { font-family: "Space Grotesk", sans-serif; font-size: clamp(20px, 2.8vh, 28px); font-weight: 600; letter-spacing: -.02em; color: var(--ink); }
.orc-p {
  font-size: 15px; line-height: 1.6; color: var(--muted); max-width: 40ch;
  background: color-mix(in srgb, var(--bg) 78%, transparent); box-shadow: 0 0 30px 14px color-mix(in srgb, var(--bg) 78%, transparent);
}
.orc-tags { list-style: none; display: flex; flex-wrap: wrap; gap: 6px; margin-top: 4px; }
.orc-tags li {
  font-size: 10px; letter-spacing: .12em; text-transform: uppercase; color: var(--prime-ink);
  border: 1px solid color-mix(in srgb, var(--prime) 35%, transparent); padding: 3px 7px;
}
.orc-step { margin-top: var(--f4); font-size: 11px; letter-spacing: .2em; color: var(--ink-dim); }
@media (prefers-reduced-motion: no-preference) {
  .orc-card.on { animation: orcIn .5s cubic-bezier(.16,1,.3,1); }
}
@keyframes orcIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }

/* --- Schéma --- */
.orc-map { position: relative; min-height: 0; }
.orc-links { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
.lnk {
  stroke: color-mix(in srgb, var(--ink-dim) 70%, transparent); stroke-width: 1; vector-effect: non-scaling-stroke;
  transition: stroke .4s;
}
.lnk.on { stroke: var(--prime); }
/* Impulsion : court segment qui voyage du centre vers le nœud (dashoffset). */
.pulse { stroke: var(--prime); stroke-width: 2; vector-effect: non-scaling-stroke; stroke-dasharray: 6 94; stroke-dashoffset: 100; opacity: 0; }

.orc-node {
  position: absolute; transform: translate(-50%, -50%); z-index: 1;
  display: flex; flex-direction: column; align-items: center; gap: 4px; max-width: 22ch;
  padding: 10px 14px; text-align: center; cursor: pointer; font: inherit; color: var(--ink);
  border: 1px solid var(--line);
  background: color-mix(in srgb, var(--bg) 82%, transparent);
  -webkit-backdrop-filter: blur(6px); backdrop-filter: blur(6px);
  transition: border-color .3s, box-shadow .3s, background .3s;
}
.orc-node .nl { font-family: "Space Grotesk", sans-serif; font-size: clamp(13px, 1.8vh, 15px); font-weight: 600; line-height: 1.2; }
.orc-node .ns { font-size: 9.5px; letter-spacing: .12em; text-transform: uppercase; color: var(--ink-dim); }
.orc-node:hover, .orc-node.on { border-color: var(--prime); box-shadow: 0 0 0 1px var(--prime), 0 0 24px color-mix(in srgb, var(--prime) 25%, transparent); }
.orc-node.on .ns { color: var(--prime-ink); }
.orc-node:focus-visible { outline: 1px solid var(--prime); outline-offset: 4px; }
/* Centre : l'orchestrateur, plus marqué (carré d'accent, zéro arrondi) */
.orc-node.hub { padding: 14px 18px; border-color: color-mix(in srgb, var(--iris-soft) 60%, transparent); }
.orc-node.hub .nl { font-size: clamp(15px, 2.2vh, 18px); }
.orc-node.hub::before {
  content: ""; position: absolute; top: -4px; left: -4px; width: 7px; height: 7px; background: var(--iris-soft);
}

/* --- Animations (seulement si permises) --- */
@media (prefers-reduced-motion: no-preference) {
  .lnk { stroke-dasharray: 100; stroke-dashoffset: 100; transition: stroke .4s, stroke-dashoffset 1s cubic-bezier(.16,1,.3,1); }
  .orc.in .lnk { stroke-dashoffset: 0; transition-delay: 0s, calc(.15s + var(--i) * .12s); }
  .orc-node { opacity: 0; transition: opacity .6s cubic-bezier(.16,1,.3,1), border-color .3s, box-shadow .3s; }
  .orc.in .orc-node { opacity: 1; }
  .orc.in .orc-node:not(.hub) { transition-delay: calc(.5s + var(--i) * .1s), 0s, 0s; }
  .orc.in .pulse.on { animation: orcPulse 1.8s cubic-bezier(.5,0,.5,1) infinite; }
}
/* Sans JS, `.in` n'arrive jamais : nœuds et liens restent visibles. */
@media (scripting: none) {
  .orc .orc-node { opacity: 1; }
  .orc .lnk { stroke-dashoffset: 0; }
}
@keyframes orcPulse { 0% { stroke-dashoffset: 100; opacity: 0; } 15% { opacity: 1; } 85% { opacity: 1; } 100% { stroke-dashoffset: 6; opacity: 0; } }

/* Tablette : panneau au-dessus, schéma dessous */
@media (max-width: 1023px) {
  .orc { grid-template-columns: 1fr; grid-template-rows: auto minmax(0, 1fr); gap: var(--f4); }
  .orc-panel { align-self: start; min-height: 8.5em; }
}
/* Mobile : nœuds compacts (titre seul), panneau resserré */
@media (max-width: 760px) {
  .orc-node { max-width: 11ch; padding: 7px 8px; }
  .orc-node .ns { display: none; }
  .orc-node.hub { padding: 8px 10px; }
  .orc-node.hub { max-width: 10ch; }
  .orc-node.hub .nl { font-size: 14px; }
  .orc-node .nl { font-size: 12.5px; }
  .orc-p { font-size: 14px; }
  .orc-panel { min-height: 10.5em; }
  .orc-step { margin-top: 10px; }
}
/* Très étroit (360 px) : sans ce resserrement, des nœuds se touchent à 3 et 6. */
@media (max-width: 380px) {
  .orc-node { padding: 5px 6px; }
  .orc-node.hub { padding: 6px; max-width: 9ch; }
}
</style>
