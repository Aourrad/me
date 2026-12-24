<script setup lang="ts">
/**
 * Section MÉTHODE : scrollytelling épinglé en 3 étapes (C4). Un blueprint
 * d'architecture s'assemble au fil du scroll ; l'étape suit la position dans
 * la section, via la boucle de scroll partagée (composables/scrollScenes).
 */
const props = defineProps<{ id: string, kicker: string, title: string, steps: { b: string, p: string }[] }>()

// Nom d'étape du HUD, indexé par `step` (3 étapes fixes : le blueprint en dépend).
// Noms du HUD dérivés des étapes (contenu CMS) ; numéros 01-03 fixés dans le code.
const stageNames = computed(() => props.steps.map(s => s.b.toUpperCase()))
const root = ref<HTMLElement | null>(null)
const visual = ref<HTMLElement | null>(null)
const step = ref(0)
const revealed = ref(false)

onMounted(() => {
  const el = root.value
  if (!el) return
  // Boucle de scroll partagée (scrollScenes) : étape = tiers de la progression
  onBeforeUnmount(addScrollScene(el, (p) => { step.value = Math.min(2, Math.floor(p * 3)) }))

  // Révélation à l'entrée (section haute : 280vh → seuil bas pour déclencher tôt)
  const io = new IntersectionObserver((es, ob) => {
    es.forEach(e => { if (e.isIntersecting) { revealed.value = true; ob.disconnect() } })
  }, { threshold: 0.1 })
  io.observe(el)
  onBeforeUnmount(() => io.disconnect())

  // Parallaxe curseur du blueprint : décoratif → off en prefers-reduced-motion.
  const pv = visual.value
  if (pv && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const onMove = (e: PointerEvent) => {
      const r = pv.getBoundingClientRect()
      pv.style.setProperty('--px', String((e.clientX - r.left) / r.width))
      pv.style.setProperty('--py', String((e.clientY - r.top) / r.height))
    }
    const onLeave = () => { pv.style.setProperty('--px', '.5'); pv.style.setProperty('--py', '.5') }
    pv.addEventListener('pointermove', onMove)
    pv.addEventListener('pointerleave', onLeave)
    onBeforeUnmount(() => {
      pv.removeEventListener('pointermove', onMove)
      pv.removeEventListener('pointerleave', onLeave)
    })
  }
})
</script>

<template>
  <section :id="id" ref="root" class="plan-sec" :class="{ in: revealed }">
    <div class="plan-sticky">
      <div class="plan-grid">
        <!-- Blueprint système : schéma d'architecture qui s'assemble au fil
             des 3 étapes (01 cadrage → 02 architecture → 03 livraison). -->
        <div
          ref="visual"
          class="plan-visual"
          :class="{ ge1: step >= 1, ge2: step >= 2 }"
          :style="{ '--step': step }" aria-hidden="true"
        >
          <div class="pv-grid" />

          <div class="bp-hud mono">
            <span>SYS.MAP</span>
            <span class="bp-stage-name"><i class="bp-live" />{{ stageNames[step] }}</span>
          </div>

          <svg class="bp-svg" viewBox="0 0 300 300" preserveAspectRatio="xMidYMid meet">
            <!-- liens (tracés progressivement) -->
            <g class="bp-links" fill="none" stroke-linecap="round">
              <line class="lnk s2 c-iris" x1="150" y1="150" x2="70" y2="72" pathLength="1" />
              <line class="lnk s2 c-prime" x1="150" y1="150" x2="230" y2="72" pathLength="1" />
              <line class="lnk s2 c-blue" x1="150" y1="150" x2="70" y2="228" pathLength="1" />
              <line class="lnk mesh c-iris" x1="70" y1="72" x2="230" y2="72" pathLength="1" />
              <line class="lnk s3 c-amber" x1="150" y1="150" x2="230" y2="228" pathLength="1" />
            </g>

            <!-- impulsion de déploiement (étape 03) -->
            <circle class="bp-pulse s3" r="2.6" />

            <!-- réticule de cadrage (étape 01) -->
            <g class="bp-cross s1" fill="none">
              <path class="ck" d="M110 134 V124 H120" pathLength="1" />
              <path class="ck" d="M180 124 H190 V134" pathLength="1" />
              <path class="ck" d="M110 166 V176 H120" pathLength="1" />
              <path class="ck" d="M190 166 V176 H180" pathLength="1" />
              <text class="ck-t" x="150" y="118">ISOLÉ</text>
            </g>

            <!-- nœuds (modules) -->
            <g class="bp-nodes">
              <g class="node core s1">
                <rect x="123" y="135" width="54" height="30" />
                <text class="nl" x="150" y="149">CORE</text>
                <text class="ns" x="150" y="158">runtime</text>
              </g>
              <g class="node c-iris s2">
                <rect x="43" y="57" width="54" height="30" />
                <text class="nl" x="70" y="71">AUTH</text>
                <text class="ns" x="70" y="80">keycloak</text>
              </g>
              <g class="node c-prime s2">
                <rect x="203" y="57" width="54" height="30" />
                <text class="nl" x="230" y="71">API</text>
                <text class="ns" x="230" y="80">gateway</text>
              </g>
              <g class="node c-blue s2">
                <rect x="43" y="213" width="54" height="30" />
                <text class="nl" x="70" y="227">DATA</text>
                <text class="ns" x="70" y="236">postgres</text>
              </g>
              <g class="node c-amber s3">
                <rect x="203" y="213" width="54" height="30" />
                <text class="nl" x="230" y="227">CDN</text>
                <text class="ns" x="230" y="236">edge</text>
              </g>
            </g>

            <!-- ligne de scan -->
            <line class="bp-scan" x1="16" y1="0" x2="284" y2="0" />
          </svg>

          <div class="bp-foot mono">
            <span>NODE {{ step + 1 }}/3</span>
            <span class="bp-foot-r">{{ step === 2 ? '● DÉPLOYÉ' : '▷ BUILD' }}</span>
          </div>
        </div>
        <div class="plan-copy">
          <div class="kicker mono">{{ kicker }} · {{ String(step + 1).padStart(2, '0') }} / 03</div>
          <h2 class="plan-title">{{ title }}</h2>
          <ol class="steps">
            <li v-for="(s, i) in steps" :key="i" :class="{ on: i === step }">
              <span class="sn mono">{{ String(i + 1).padStart(2, '0') }}</span>
              <div><b>{{ s.b }}</b><p>{{ s.p }}</p></div>
            </li>
          </ol>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.kicker { display: inline-flex; align-items: center; gap: 14px; font-size: 12px; letter-spacing: .32em; text-transform: uppercase; color: var(--iris-soft); margin-bottom: var(--f4); }
.kicker::before { content: ""; width: 34px; height: 1px; background: var(--prime-2); }
/* Scrollytelling (C4) : la section est haute (3 beats) et son contenu reste
   épinglé (sticky) le temps qu'on la traverse ; methodStep suit la position. */
.plan-sec { position: relative; z-index: 10; height: 280vh; }
.plan-sticky {
  position: sticky; top: 0; height: 100vh; height: 100svh;
  display: flex; align-items: center; padding: var(--f6) var(--gutter);
}
.plan-grid { display: grid; grid-template-columns: 1fr 1fr; align-items: center; gap: var(--f6); width: 100%; }
/* --- Blueprint système (visuel MÉTHODE) ---
   Panneau « écran » toujours sombre (indépendant du thème, comme un moniteur
   technique) : un schéma d'architecture s'assemble au fil des 3 étapes.
   Couleurs neutres fixées en dur (fond sombre imposé) ; accents via tokens. */
.plan-visual {
  position: relative; height: 62vh; border: 1px solid var(--line); overflow: hidden;
  /* Variables locales thémées : écran sombre translucide en dark, blueprint
     clair translucide en light. Le flou + l'alpha laissent transparaître les
     particules du canvas derrière (profondeur). */
  --bp-panel: rgba(5, 7, 14, .70);
  --bp-glow: rgba(0, 229, 199, .06);
  --bp-ink: #EAF0F5;
  --bp-dim: #7E8AA0;
  --bp-node: rgba(8, 12, 22, .82);
  --bp-grid: rgba(234, 240, 245, .05);
  background:
    radial-gradient(120% 120% at 50% 0%, var(--bp-glow), transparent 55%),
    var(--bp-panel);
  -webkit-backdrop-filter: blur(6px); backdrop-filter: blur(6px);
  --px: .5; --py: .5; /* position curseur normalisée (0..1), pilotée en JS */
  transition: border-color .5s ease, box-shadow .5s ease, background .5s ease,
    -webkit-backdrop-filter .5s ease, backdrop-filter .5s ease;
}
:root[data-theme="light"] .plan-visual {
  --bp-panel: rgba(240, 243, 248, .55);
  --bp-glow: rgba(0, 168, 143, .12);
  --bp-ink: #0C1220;
  --bp-dim: #55607A;
  --bp-node: rgba(255, 255, 255, .68);
  --bp-grid: rgba(12, 18, 32, .07);
}
.plan-visual:hover {
  border-color: rgba(0, 229, 199, .45);
  box-shadow: inset 0 0 90px rgba(0, 229, 199, .10), 0 24px 70px rgba(0, 0, 0, .30);
  -webkit-backdrop-filter: blur(10px); backdrop-filter: blur(10px);
}
:root[data-theme="light"] .plan-visual:hover {
  box-shadow: inset 0 0 90px rgba(0, 168, 143, .12), 0 24px 70px rgba(30, 42, 70, .16);
}
/* Grille blueprint de fond */
.pv-grid {
  position: absolute; inset: 0; opacity: .5; pointer-events: none;
  background-image: linear-gradient(var(--bp-grid) 1px, transparent 1px),
    linear-gradient(90deg, var(--bp-grid) 1px, transparent 1px);
  background-size: 30px 30px;
  transition: opacity .5s ease;
}
.plan-visual:hover .pv-grid { opacity: .85; }
/* Halo lumineux qui suit le curseur (conservé) */
.plan-visual::after {
  content: ""; position: absolute; inset: 0; pointer-events: none; opacity: 0;
  transition: opacity .5s ease; mix-blend-mode: screen;
  background: radial-gradient(220px 220px at calc(var(--px) * 100%) calc(var(--py) * 100%), rgba(0,229,199,.18), transparent 70%);
}
.plan-visual:hover::after { opacity: 1; }

/* En-tête / pied HUD (mono) */
.bp-hud, .bp-foot {
  position: absolute; left: 0; right: 0; z-index: 3; display: flex; justify-content: space-between;
  padding: 12px 14px; font-size: 9.5px; letter-spacing: .18em; text-transform: uppercase;
  color: var(--bp-dim); pointer-events: none; transition: color .4s ease;
}
.bp-hud { top: 0; } .bp-foot { bottom: 0; }
.bp-stage-name { color: var(--prime); display: inline-flex; align-items: center; gap: 7px; transition: color .4s ease; }
.plan-visual.ge2 .bp-stage-name { color: var(--amber); }
.bp-live { width: 5px; height: 5px; background: currentColor; box-shadow: 0 0 7px currentColor; }
.plan-visual.ge2 .bp-live { animation: bpBlink 1.4s steps(1, end) infinite; }
.plan-visual.ge2 .bp-foot-r { color: var(--prime); }
@keyframes bpBlink { 0%, 60% { opacity: 1; } 61%, 100% { opacity: .25; } }

/* SVG : parallaxe curseur douce */
.bp-svg { position: absolute; inset: 0; width: 100%; height: 100%; z-index: 2; overflow: visible; transition: transform .5s ease-out, filter .5s ease; }
.plan-visual:hover .bp-svg {
  transform: translate(calc((var(--px) - .5) * 10px), calc((var(--py) - .5) * 10px));
  filter: saturate(1.14) brightness(1.07);
}
/* Couleurs d'accent (strokes) */
.c-prime { stroke: var(--prime); } .c-iris { stroke: var(--iris-soft); }
.c-blue { stroke: var(--prime-2); } .c-amber { stroke: var(--amber); }

/* Liens : tracés au fil des étapes via stroke-dashoffset (pathLength=1) */
.bp-links .lnk {
  stroke-width: 1; opacity: 0; stroke-dasharray: 1; stroke-dashoffset: 1;
  transition: stroke-dashoffset .9s cubic-bezier(.16,1,.3,1), opacity .5s ease;
}
.plan-visual.ge1 .lnk.s2 { opacity: .72; stroke-dashoffset: 0; }
.plan-visual.ge2 .lnk.s3 { opacity: .85; stroke-dashoffset: 0; }
.lnk.mesh { stroke-dasharray: 2 3; }
.plan-visual.ge1 .lnk.mesh { opacity: .3; }

/* Réticule de cadrage (étape 01) */
.bp-cross { opacity: 0; transition: opacity .6s ease; }
.plan-sec.in .plan-visual .bp-cross.s1 { opacity: 1; }
.bp-cross .ck {
  stroke: var(--prime); stroke-width: 1.2; stroke-linecap: round;
  stroke-dasharray: 1; stroke-dashoffset: 1;
  transition: stroke-dashoffset .8s cubic-bezier(.16,1,.3,1) .1s;
}
.plan-sec.in .plan-visual .bp-cross.s1 .ck { stroke-dashoffset: 0; }
.ck-t { fill: var(--prime); font-family: "Geist Mono", monospace; font-size: 6px; letter-spacing: .22em; text-anchor: middle; }

/* Nœuds (modules) : apparition en scale + fondu */
.bp-nodes .node {
  opacity: 0; transform: scale(.72); transform-box: fill-box; transform-origin: center;
  transition: opacity .5s ease, transform .6s cubic-bezier(.16,1,.3,1);
}
.plan-sec.in .plan-visual .node.s1 { opacity: 1; transform: none; }
.plan-visual.ge1 .node.s2 { opacity: 1; transform: none; }
.plan-visual.ge2 .node.s3 { opacity: 1; transform: none; }
.bp-nodes { transition: filter .5s ease; }
.plan-visual:hover .bp-nodes { filter: drop-shadow(0 0 5px rgba(0, 229, 199, .18)); }
.bp-nodes rect { fill: var(--bp-node); stroke: var(--prime); stroke-width: 1; transition: fill .4s ease, stroke-width .4s ease; }
.plan-visual:hover .bp-nodes rect { stroke-width: 1.4; }
.node.c-iris rect { stroke: var(--iris-soft); }
.node.c-prime rect { stroke: var(--prime); }
.node.c-blue rect { stroke: var(--prime-2); }
.node.c-amber rect { stroke: var(--amber); }
.bp-nodes .nl { fill: var(--bp-ink); font-family: "Geist Mono", monospace; font-size: 8px; font-weight: 500; letter-spacing: .08em; text-anchor: middle; transition: fill .4s ease; }
.bp-nodes .ns { fill: var(--bp-dim); font-family: "Geist Mono", monospace; font-size: 5px; letter-spacing: .1em; text-anchor: middle; text-transform: uppercase; transition: fill .4s ease; }
.node.core .nl { fill: var(--prime); }

/* Impulsion de déploiement (étape 03) : voyage CORE → CDN en boucle */
.bp-pulse {
  fill: var(--amber); opacity: 0; filter: drop-shadow(0 0 4px var(--amber));
  offset-path: path("M150 150 L230 228");
}
.plan-visual.ge2 .bp-pulse { animation: bpDeploy 1.9s cubic-bezier(.5,0,.5,1) infinite; }
@keyframes bpDeploy { 0% { offset-distance: 0%; opacity: 0; } 12% { opacity: 1; } 88% { opacity: 1; } 100% { offset-distance: 100%; opacity: 0; } }

/* Ligne de scan (quand la section est active) */
.bp-scan { stroke: var(--prime); stroke-width: 1; opacity: 0; }
.plan-sec.in .plan-visual .bp-scan { animation: bpScan 5s ease-in-out infinite; }
@keyframes bpScan {
  0% { transform: translateY(10px); opacity: 0; }
  12% { opacity: .35; } 88% { opacity: .35; }
  100% { transform: translateY(290px); opacity: 0; }
}

@media (prefers-reduced-motion: reduce) {
  .bp-svg, .bp-links .lnk, .bp-cross .ck, .bp-nodes .node, .bp-cross { transition: none; }
  .plan-visual:hover .bp-svg { transform: none; }
  .bp-scan, .plan-visual.ge2 .bp-pulse, .plan-visual.ge2 .bp-live { animation: none; }
}
.plan-title {
  font-family: "Space Grotesk", sans-serif; font-weight: 600; font-size: clamp(30px, 4vw, 52px);
  letter-spacing: -.03em; line-height: 1.05; width: max-content; max-width: 100%;
  position: relative; transition: transform .5s cubic-bezier(.16, 1, .3, 1);
}
/* Halo composité (opacity only), même logique + même timing que .title — voir SectionBlock */
.plan-title::before {
  content: ""; position: absolute; inset: -16% -8%; z-index: -1; pointer-events: none;
  background: radial-gradient(58% 120% at 50% 50%, rgba(0,229,199,.16), rgba(108,75,255,.07) 45%, transparent 72%);
  opacity: 0; transition: opacity .5s cubic-bezier(.16, 1, .3, 1);
}
.plan-title:hover { transform: translateY(-5px); }
.plan-title:hover::before { opacity: 1; }
.plan-copy:hover .plan-title { will-change: transform; }
@media (prefers-reduced-motion: reduce) {
  .plan-title { transition: none; }
  .plan-title:hover { transform: none; }
}
.steps { list-style: none; margin-top: var(--f5); display: flex; flex-direction: column; gap: var(--f4); }
.steps li { display: flex; gap: var(--f4); align-items: flex-start; position: relative; padding-left: var(--f4); opacity: 0; transform: translateX(-16px); }
.plan-sec.in .steps li { transition: opacity .6s cubic-bezier(.16,1,.3,1), transform .6s cubic-bezier(.16,1,.3,1); opacity: 1; transform: none; }
.plan-sec.in .steps li:nth-child(1) { transition-delay: .35s; }
.plan-sec.in .steps li:nth-child(2) { transition-delay: .5s; }
.plan-sec.in .steps li:nth-child(3) { transition-delay: .65s; }
/* Mise en avant de l'étape active (C4) : les autres s'estompent */
.steps li { transition: opacity .45s ease, transform .6s cubic-bezier(.16,1,.3,1); }
.plan-sec.in .steps li.on { opacity: 1; }
.plan-sec.in .steps li:not(.on) { opacity: .38; }
.steps li.on .sn { color: var(--prime); text-shadow: 0 0 10px rgba(0,229,199,.6); }
.steps li.on b { color: var(--ink); }
/* Le visuel avance légèrement au fil des étapes */
.plan-visual .pv-grid { transition: transform .6s cubic-bezier(.16,1,.3,1), opacity .5s ease; transform: translateY(calc(var(--step, 0) * -7px)); }
.steps .sn { flex: none; font-size: 13px; color: var(--prime); padding-top: 3px; width: 24px; }
.steps b { font-family: "Space Grotesk", sans-serif; font-size: 18px; font-weight: 600; display: block; margin-bottom: 4px; }
/* Voile de lisibilité derrière les étapes (la sphère traverse cette colonne). */
.steps { background: color-mix(in srgb, var(--bg) 78%, transparent); box-shadow: 0 0 36px 18px color-mix(in srgb, var(--bg) 78%, transparent); }
.steps p { font-size: 14px; color: var(--muted); line-height: 1.55; max-width: 34ch; }
.steps li::before { content: ""; position: absolute; left: 0; top: 6px; bottom: calc(-1 * var(--f4)); width: 1px; background: linear-gradient(var(--prime), transparent); }
.steps li:last-child::before { display: none; }
/* Sans JS, `.in` n'arrive jamais : les étapes restent lisibles. */
@media (scripting: none) {
  .steps li { opacity: 1; transform: none; }
}
@media (max-width: 860px) {
  /* Mobile : pas d'épinglage, la section reprend un flux normal empilé */
  .plan-sec { height: auto; }
  .plan-sticky { position: static; height: auto; padding: var(--f6) var(--gutter); }
  .plan-grid { grid-template-columns: 1fr; gap: var(--f5); }
  .plan-visual { height: 34vh; }
}
</style>
