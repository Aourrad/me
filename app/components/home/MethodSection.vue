<script setup lang="ts">
import { BEATS } from '~/utils/method'

/**
 * Section MÉTHODE : scène épinglée en plein écran. Au défilement, le schéma suit une personne qui se
 * connecte à un portail (6 temps), reliés aux 3 étapes du contenu.
 */
const props = defineProps<{ id: string, kicker: string, title: string, steps: { b: string, p: string }[] }>()

const stageNames = computed(() => props.steps.map(s => s.b.toUpperCase()))
const NODES = [
  { beat: 1, name: 'La personne', tech: 'Son besoin', text: 'Qui ouvre le portail, que cherche-t-elle, qu’est-ce qui la bloque ?', icon: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21c1-4 4-6 8-6s7 2 8 6' },
  { beat: 2, name: 'Son navigateur', tech: 'Interface Nuxt / Vue', text: 'Il demande la page du portail.', icon: 'M3 5h18v14H3zM3 9h18M6 7h.01M9 7h.01' },
  { beat: 3, name: 'Vérification d’identité', tech: 'Keycloak', text: 'Une seule connexion confirme qui elle est.', icon: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM8.5 12l2.5 2.5L15.5 10' },
  { beat: 4, name: 'Service métier', tech: 'API Laravel / Node.js', text: 'Il contrôle ses droits avant de répondre.', icon: 'M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16' },
  { beat: 5, name: 'Informations', tech: 'Base de données', text: 'Seul ce qu’elle a le droit de voir est lu.', icon: 'M4 6c0-4 16-4 16 0s-16 4-16 0v12c0 4 16 4 16 0V6M4 12c0 4 16 4 16 0' },
]
const DELIVERY = ['Tests automatiques', 'Mise en ligne', 'Surveillance', 'Retour arrière possible']

const root = ref<HTMLElement | null>(null)
const progress = ref(0)
const grow = ref(0)
const state = computed(() => methodState(progress.value))
const beat = computed(() => state.value.beat)
const step = computed(() => state.value.step)
const revealed = ref(false)
const smoothScroll = inject<(e: MouseEvent, target: string) => void>('smoothScroll')

const titleEl = ref<HTMLElement | null>(null)
useTitleReveal(titleEl, 2.9)

onMounted(() => {
  const el = root.value
  if (!el) return
  onBeforeUnmount(addScrollScene(el, (p) => {
    progress.value = p
    grow.value = Math.min(1, p / 0.12)
  }))

  const io = new IntersectionObserver((es, ob) => {
    es.forEach(e => { if (e.isIntersecting) { revealed.value = true; ob.disconnect() } })
  }, { threshold: 0.05 })
  io.observe(el)
  onBeforeUnmount(() => io.disconnect())
})
</script>

<template>
  <section :id="id" ref="root" class="plan-sec" :class="{ in: revealed }">
    <div class="plan-sticky">
      <div class="plan-copy">
        <div class="kicker mono">{{ kicker }} · {{ String(step + 1).padStart(2, '0') }} / 03</div>
        <h2 ref="titleEl" class="plan-title">{{ title }}</h2>
      </div>

      <div class="plan-visual" :style="{ '--grow': grow }">
        <div class="bp-hud mono">
          <span>SYS.MAP · une connexion au portail</span>
          <span class="bp-stage-name"><i class="bp-live" />{{ stageNames[step] }}</span>
        </div>
        <ol class="map" role="list">
          <li v-for="n in NODES" :key="n.name" :data-beat="n.beat" :class="{ now: beat === n.beat, done: beat > n.beat }">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path :d="n.icon" /></svg>
            <b>{{ n.name }}</b>
            <span class="tech mono">{{ n.tech }}</span>
            <span class="say">{{ n.text }}</span>
          </li>
        </ol>
        <div class="delivery" :data-beat="BEATS" :class="{ now: beat === BEATS }">
          <b class="mono">Mise en service</b>
          <ul role="list"><li v-for="d in DELIVERY" :key="d">{{ d }}</li></ul>
        </div>
        <span class="bp-scan" aria-hidden="true" />
      </div>

      <ol class="steps">
        <li v-for="(s, i) in steps" :key="i" :class="{ on: i === step }">
          <span class="sn mono">{{ String(i + 1).padStart(2, '0') }}</span>
          <div><b>{{ s.b }}</b><p>{{ s.p }}</p></div>
        </li>
      </ol>

      <a class="skip-scene mono" href="#ia" data-cursor="Aller" @click="smoothScroll?.($event, '#ia')">Passer cette scène ↓</a>
    </div>
  </section>
</template>

<style scoped>
.kicker { display: inline-flex; align-items: center; gap: 14px; font-size: 12px; letter-spacing: .32em; text-transform: uppercase; color: var(--iris-soft); margin-bottom: 10px; }
.kicker::before { content: ""; width: 34px; height: 1px; background: var(--prime-2); }
.plan-sec { position: relative; z-index: 10; height: 400vh; }
.plan-sticky {
  position: sticky; top: 0; height: 100vh; height: 100svh;
  display: flex; flex-direction: column; gap: 14px;
  padding: clamp(104px, 13vh, 120px) var(--gutter) clamp(10px, 2vh, 34px);
}
.plan-title {
  font-family: "Space Grotesk", sans-serif; font-weight: 600; font-size: clamp(24px, min(3.2vw, 4.6vh), 44px);
  letter-spacing: -.03em; line-height: 1.1;
}
.plan-title :deep(.line) { overflow: hidden; padding-bottom: .08em; margin-bottom: -.08em; }
.plan-title :deep(.word) { display: inline-block; }

/* --- Schéma --- */
.plan-visual {
  position: relative; flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: center; gap: 14px;
  padding: 34px var(--f4) var(--f4); border: 1px solid var(--line);
  background: color-mix(in srgb, var(--bg) 80%, transparent); backdrop-filter: blur(6px);
  transform: scale(calc(.9 + .1 * var(--grow, 1)));
}
.bp-hud {
  position: absolute; left: 0; right: 0; top: 0; display: flex; justify-content: space-between; gap: 12px;
  padding: 10px 14px; font-size: 10px; letter-spacing: .18em; text-transform: uppercase; color: var(--ink-dim);
}
.bp-stage-name { color: var(--prime-ink); display: inline-flex; align-items: center; gap: 7px; }
.bp-live { width: 5px; height: 5px; background: currentColor; }
.map { list-style: none; display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 26px; }
.map li {
  position: relative; display: flex; flex-direction: column; gap: 6px; padding: 14px 12px;
  border: 1px solid var(--line); background: var(--bg); color: var(--ink-dim);
}
.map li:not(:last-child)::after { content: "→"; position: absolute; left: calc(100% + 6px); top: 50%; translate: 0 -50%; color: var(--ink-dim); }
.map svg { width: 28px; height: 28px; fill: none; stroke: currentColor; stroke-width: 1.4; stroke-linecap: square; }
.map b { font-size: 15px; line-height: 1.25; }
.tech { font-size: 10px; letter-spacing: .12em; text-transform: uppercase; }
.say { font-size: 13px; line-height: 1.5; }
/* Inactif : estompé par la couleur, pas par l'opacité (contraste AA). */
.map li.done { color: var(--ink); border-color: color-mix(in srgb, var(--prime) 40%, var(--line)); }
.map li.done::after { color: var(--prime-ink); }
.map li.now { color: var(--ink); border-color: var(--prime); box-shadow: 0 0 0 1px var(--prime), 0 0 26px color-mix(in srgb, var(--prime) 24%, transparent); }
.map li.now svg, .map li.now .tech { color: var(--prime-ink); }
.delivery { display: flex; align-items: center; flex-wrap: wrap; gap: 10px var(--f4); padding: 10px 12px; border: 1px dashed var(--line); color: var(--ink-dim); }
.delivery b { font-size: 10px; letter-spacing: .14em; text-transform: uppercase; }
.delivery ul { list-style: none; display: flex; flex-wrap: wrap; gap: 8px; }
.delivery li { font-size: 13px; padding: 3px 9px; border: 1px solid var(--line); }
.delivery.now { color: var(--ink); border-color: var(--amber); }
.delivery.now li { border-color: var(--amber); }
.bp-scan { position: absolute; left: 0; right: 0; top: 0; height: 1px; background: var(--prime); opacity: 0; pointer-events: none; }
.plan-sec.in .bp-scan { animation: bpScan 3s ease-in-out 1; }
@keyframes bpScan { 0% { top: 0; opacity: 0; } 15%, 85% { opacity: .35; } 100% { top: 100%; opacity: 0; } }
@media (prefers-reduced-motion: no-preference) {
  .map li, .delivery { transition: border-color var(--dur-normal), box-shadow var(--dur-normal), color var(--dur-normal), translate var(--dur-normal) var(--ease-out); }
  .map li.now { translate: 0 -6px; }
}
@media (prefers-reduced-motion: reduce) {
  .plan-visual { transform: none; }
  .plan-sec.in .bp-scan { animation: none; }
}

/* --- Étapes du contenu --- */
.steps { list-style: none; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--f4); }
.steps li { display: flex; gap: 12px; padding-top: 10px; border-top: 2px solid var(--line); background: color-mix(in srgb, var(--bg) 78%, transparent); }
.steps li.on { border-color: var(--prime); }
.sn { flex: none; font-size: 13px; color: var(--prime-ink); }
.steps b { font-size: 16px; font-weight: 600; display: block; margin-bottom: 4px; color: var(--ink-dim); }
.steps p { font-size: 13px; line-height: 1.5; color: var(--ink-dim); }
.steps li.on b { color: var(--ink); }
.steps li.on p { color: var(--muted); }
.skip-scene { align-self: flex-end; }

/* Écran bas : le schéma garde l'essentiel. */
@media (min-width: 861px) and (max-height: 800px) {
  .map li { padding: 10px; gap: 4px; }
  .map b { font-size: 13px; }
  .say, .steps p { font-size: 12px; line-height: 1.4; }
  .delivery li { font-size: 12px; }
}
@media (min-width: 861px) and (max-height: 700px) {
  .plan-sticky { gap: 8px; }
  .plan-visual { gap: 8px; padding: 30px 12px 10px; }
  .map li { padding: 8px; gap: 2px; }
  .map svg { width: 20px; height: 20px; }
  .say, .steps p { font-size: 11.5px; line-height: 1.35; }
  .delivery { padding: 6px 10px; }
}

/* Mobile, écran bas et sans script : pas d'épinglage, flux empilé, tout est lisible. */
@media (max-width: 860px), (max-height: 599px) {
  .plan-sec { height: auto; }
  .plan-sticky { position: static; height: auto; padding: var(--f6) var(--gutter); gap: var(--f4); }
  .plan-visual { transform: none; flex: none; }
  .map { grid-template-columns: minmax(0, 1fr); }
  .map li:not(:last-child)::after { content: "↓"; left: 50%; top: calc(100% + 3px); translate: -50% 0; }
  .map li.now { translate: none; }
  .steps { grid-template-columns: minmax(0, 1fr); }
  .skip-scene { display: none; }
}
@media (scripting: none) {
  .plan-sec { height: auto; }
  .plan-sticky { position: static; height: auto; }
  .plan-visual { transform: none; flex: none; }
  .skip-scene { display: none; }
}
</style>
