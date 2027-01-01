<script setup lang="ts">
/**
 * Fiches projet dans une fenêtre modale, en carrousel (scroll-snap natif).
 * Ouverture pilotée par l'état partagé `project-open` (cartes et résumé).
 */
import type { Project } from '~~/shared/homeContent'

const props = defineProps<{ items: Project[], studies: string[] }>()
const sheets = computed(() => props.items.flatMap((p, i) => (p.detail ? [{ ...p, detail: p.detail, i }] : [])))
const request = useProjectOpen()
const linked = useCardLink(() => props.studies)

const dialog = ref<{ open: () => void, close: () => void, box: HTMLElement | null } | null>(null)
const track = ref<HTMLElement | null>(null)
const current = ref(0)
const mounted = ref(false)
let back: string | undefined
// Position visée par un bouton : les valeurs intermédiaires du défilement sont ignorées.
let goal: number | null = null

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches

// La diapositive quittée devient inerte : le focus qu'elle porte retomberait sur la page.
function select(n: number) {
  if (n !== current.value && track.value?.contains(document.activeElement)) track.value.focus({ preventScroll: true })
  current.value = n
}
function go(n: number, smooth = true) {
  const el = track.value
  if (!el) return
  select(Math.max(0, Math.min(sheets.value.length - 1, n)))
  goal = current.value
  el.scrollTo({ left: current.value * el.clientWidth, behavior: smooth && !reduced() ? 'smooth' : 'instant' })
}
function onScroll() {
  const el = track.value
  if (!el?.clientWidth) return
  if (goal !== null) {
    if (Math.abs(el.scrollLeft - goal * el.clientWidth) < 2) goal = null
    return
  }
  select(Math.round(el.scrollLeft / el.clientWidth))
}
const release = () => { goal = null }

function show(n: number) {
  dialog.value?.open()
  go(n, false)
}

watch(request, async (r) => {
  if (!r) return
  const n = sheets.value.findIndex(s => s.i === r.i)
  if (n < 0) { request.value = null; return }
  trackEvent('projet', { nom: props.items[r.i]!.h })
  back = r.back
  // La carte se transforme en fenêtre quand le navigateur sait le faire.
  const card = r.back ? null : document.getElementById(`projet-more-${r.i}`)?.closest<HTMLElement>('.card')
  if (!card || !document.startViewTransition || reduced()) return show(n)
  card.style.viewTransitionName = 'fiche'
  const vt = document.startViewTransition(async () => {
    card.style.viewTransitionName = ''
    show(n)
    await nextTick()
    go(n, false)
    if (dialog.value?.box) dialog.value.box.style.viewTransitionName = 'fiche'
  })
  vt.finished.finally(() => { if (dialog.value?.box) dialog.value.box.style.viewTransitionName = '' })
})

const refocus = () => document.getElementById(back ?? `projet-more-${sheets.value[current.value]?.i}`)?.focus({ preventScroll: true })
function onClose() {
  request.value = null
  refocus()
}
// `close` est différé : le focus va tout de suite à la carte de la fiche lue, que le retour à l'accueil retrouvera.
function follow() {
  dialog.value?.close()
  refocus()
}

onMounted(() => {
  mounted.value = true
  // La largeur change (rotation) : la diapositive courante reste en face.
  const ro = new ResizeObserver(() => { if (track.value?.clientWidth) go(current.value, false) })
  if (track.value) ro.observe(track.value)
  onBeforeUnmount(() => { ro.disconnect(); request.value = null })
})
</script>

<template>
  <AppDialog v-if="sheets.length" ref="dialog" label="Fiche projet" readable @close="onClose" @keydown.left.prevent="go(current - 1)" @keydown.right.prevent="go(current + 1)">
    <div class="pd">
      <div ref="track" class="track" tabindex="-1" @scroll.passive="onScroll" @pointerdown="release" @wheel.passive="release">
        <article v-for="(s, n) in sheets" :key="s.k" class="slide" :inert="mounted && n !== current" :aria-labelledby="`fiche-${s.i}`">
          <span class="k mono">{{ s.k }}</span>
          <h3 :id="`fiche-${s.i}`">{{ s.h }}</h3>
          <ProjectSchema v-if="s.detail.schema" :name="s.detail.schema" />
          <h4 class="mono">Le problème</h4>
          <p>{{ s.detail.problem }}</p>
          <h4 class="mono">Ma décision</h4>
          <p>{{ s.detail.decision }}</p>
          <h4 class="mono">Le résultat</h4>
          <p>{{ s.detail.result }}</p>
          <ul class="tools mono" aria-label="Outils">
            <li v-for="t in s.detail.tools" :key="t">{{ t }}</li>
          </ul>
          <NuxtLink v-if="linked(s.href)" class="link mono" :to="s.href" data-cursor="Ouvrir" @click="follow">Voir le projet →</NuxtLink>
        </article>
      </div>
      <div v-if="sheets.length > 1" class="ctl mono">
        <button type="button" aria-label="Projet précédent" :aria-disabled="current === 0" @click="go(current - 1)">←</button>
        <span aria-live="polite">{{ current + 1 }} / {{ sheets.length }}</span>
        <button type="button" aria-label="Projet suivant" :aria-disabled="current === sheets.length - 1" @click="go(current + 1)">→</button>
      </div>
    </div>
  </AppDialog>
</template>

<style scoped>
.pd { display: flex; flex-direction: column; min-height: 0; flex: 1; }
.track { display: flex; min-height: 0; overflow: auto hidden; scroll-snap-type: x mandatory; scrollbar-width: none; }
.slide { flex: 0 0 100%; min-width: 0; overflow-y: auto; scroll-snap-align: start; scroll-snap-stop: always; padding: var(--f4) 6px; }
.k { font-size: 11px; letter-spacing: .15em; text-transform: uppercase; color: var(--prime-ink); }
h3 { font-size: clamp(22px, 3.4vw, 32px); font-weight: 600; letter-spacing: -.02em; line-height: 1.15; margin: 8px 0 var(--f4); }
h4 { font-size: 11px; letter-spacing: .18em; text-transform: uppercase; color: var(--iris-soft); margin: var(--f4) 0 6px; }
p { font-size: 15px; line-height: 1.6; color: var(--muted); max-width: 70ch; }
.tools { list-style: none; display: flex; flex-wrap: wrap; gap: 6px; margin-top: var(--f4); }
.tools li { font-size: 10px; letter-spacing: .1em; text-transform: uppercase; color: var(--prime-ink); border: 1px solid color-mix(in srgb, var(--prime) 35%, transparent); padding: 3px 7px; }
.link { display: inline-block; margin-top: var(--f4); color: var(--ink); font-size: 12px; letter-spacing: .14em; text-transform: uppercase; }
.ctl { flex: none; display: flex; align-items: center; justify-content: center; gap: var(--f4); padding-top: 12px; border-top: 1px solid var(--line); font-size: 12px; letter-spacing: .14em; }
.ctl button { width: 40px; height: 34px; background: none; border: 1px solid var(--line); color: var(--ink); cursor: pointer; }
.ctl button[aria-disabled="true"] { opacity: .35; }
.ctl button:focus-visible, .link:focus-visible { outline: 1px solid var(--prime); outline-offset: 3px; }
@media (scripting: none) {
  .track { flex-direction: column; overflow: visible; }
  .ctl { display: none; }
}
</style>
