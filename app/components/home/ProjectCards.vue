<script setup lang="ts">
import type Atropos from 'atropos'
import type { Project } from '~~/shared/homeContent'
import { isCardLink } from '~/utils/cardLink'
import { AMPLITUDE, DURATION } from '~/utils/motion'

/**
 * Cartes projets : tilt 3D Atropos + ressort au lancer (D4).
 * Atropos et le ressort sont instanciés dans onMounted (ils touchent `window`).
 */
defineProps<{ items: Project[] }>()
const request = useProjectOpen()
const root = ref<HTMLElement | null>(null)
const router = useRouter()
const linked = (href: string) => isCardLink(href, path => router.resolve(path).matched.length > 0)

onMounted(() => {
  if (!root.value || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const els = [...root.value.querySelectorAll<HTMLElement>('.atropos')]
  // Atropos fait tourner une boucle rAF permanente par instance : seulement à l'écran.
  let tilts: ReturnType<typeof Atropos>[] = []
  const stopTilts = () => { tilts.forEach(t => t.destroy()); tilts = [] }
  // Chargé à l'approche des cartes ; `visible` relu après l'attente.
  let visible = false
  const io = new IntersectionObserver(async (es) => {
    visible = es.some(e => e.isIntersecting)
    if (!visible) return stopTilts()
    const { default: create } = await import('atropos')
    if (visible && !tilts.length) tilts = els.map(el => create({ el, activeOffset: 30, shadow: false, highlight: false, rotateXMax: AMPLITUDE.tilt, rotateYMax: AMPLITUDE.tilt, duration: DURATION.slow * 1000 }))
  }, { rootMargin: '200px' })
  io.observe(root.value)
  onBeforeUnmount(() => { visible = false; io.disconnect(); stopTilts() })
  if (!matchMedia('(pointer:fine)').matches) return

  // Ressort 2D amorti (maison) : on saisit et on lance une carte, elle revient
  // à sa place sans rebond. On translate le conteneur .atropos
  // (Atropos transforme les couches internes → aucun conflit). Souris seulement.
  const clamp = (v: number) => Math.max(-4000, Math.min(4000, v))
  const cleanups: Array<() => void> = []
  els.forEach((el) => {
    let x = 0, y = 0, vx = 0, vy = 0, dragging = false, moved = false
    let baseX = 0, baseY = 0, lastT = 0, raf = 0, last = 0
    const k = 190, c = 2 * Math.sqrt(k) // amorti critique : retour sans rebond
    const loop = (now: number) => {
      const dt = Math.min(0.032, (now - last) / 1000 || 0.016); last = now
      if (!dragging) {
        vx += (-k * x - c * vx) * dt; vy += (-k * y - c * vy) * dt
        x += vx * dt; y += vy * dt
      }
      el.style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px)`
      if (dragging || Math.abs(x) > 0.15 || Math.abs(y) > 0.15 || Math.abs(vx) > 1 || Math.abs(vy) > 1)
        raf = requestAnimationFrame(loop)
      else { raf = 0; x = y = vx = vy = 0; el.style.transform = '' }
    }
    const start = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop) } }
    const onDown = (e: PointerEvent) => {
      dragging = true; moved = false; baseX = e.clientX - x; baseY = e.clientY - y
      lastT = performance.now(); start()
    }
    const onMove = (e: PointerEvent) => {
      if (!dragging) return
      const now = performance.now(), dt = Math.max(0.001, (now - lastT) / 1000); lastT = now
      const nx = e.clientX - baseX, ny = e.clientY - baseY
      vx = clamp((nx - x) / dt); vy = clamp((ny - y) / dt); x = nx; y = ny
      // Capture au seuil seulement : dès l'appui, le clic irait au conteneur et non au lien.
      if (!moved && Math.abs(x) + Math.abs(y) > 4) { moved = true; el.setPointerCapture(e.pointerId); el.classList.add('dragging') }
    }
    const onUp = (e: PointerEvent) => {
      if (!dragging) return
      dragging = false; el.classList.remove('dragging')
      try { el.releasePointerCapture(e.pointerId) } catch { /* déjà relâché */ }
    }
    // Empêche l'ouverture si la carte a été déplacée (pas un clic ; detail 0 = clavier).
    const onClick = (e: MouseEvent) => { if (moved && e.detail !== 0) { e.preventDefault(); e.stopPropagation() } }
    el.addEventListener('pointerdown', onDown)
    // Sur window : avant la capture, le geste peut se terminer hors de la carte.
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
    el.addEventListener('click', onClick, true)
    cleanups.push(() => {
      cancelAnimationFrame(raf)
      el.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
      el.removeEventListener('click', onClick, true)
    })
  })
  onBeforeUnmount(() => cleanups.forEach(fn => fn()))
})
</script>

<template>
  <div ref="root" class="cards">
    <div v-for="(s, i) in items" :key="s.k" class="atropos" data-atropos data-enter :style="{ '--i': i }">
      <div class="atropos-scale"><div class="atropos-rotate"><div class="atropos-inner">
        <component
          :is="!s.detail && linked(s.href) ? 'a' : 'div'" class="card" :class="{ opens: s.detail }"
          :href="!s.detail && linked(s.href) ? s.href : undefined" draggable="false" :data-cursor="s.detail || linked(s.href) ? 'Ouvrir' : undefined"
          @click="!s.detail && linked(s.href) && trackEvent('projet', { nom: s.h })"
        >
          <img v-if="s.img" class="thumb" :src="s.img" alt="" loading="lazy" decoding="async" data-atropos-offset="1">
          <span class="k mono">{{ s.k }}</span>
          <h3 data-atropos-offset="4">{{ s.h }}</h3>
          <p data-atropos-offset="2">{{ s.p }}</p>
          <button v-if="s.detail" :id="`projet-more-${i}`" class="more mono" type="button" aria-haspopup="dialog" :aria-label="`Voir la fiche : ${s.h}`" @click="request = { i }">
            Voir la fiche →
          </button>
          <svg v-else-if="linked(s.href)" class="parrow" viewBox="0 0 12 12" data-atropos-offset="6" aria-hidden="true">
            <path d="M2 6h5M5 3h3v3M5 9h3V6" shape-rendering="crispEdges" />
          </svg>
        </component>
      </div></div></div>
    </div>
  </div>
  <ProjectDialog :items="items" />
</template>

<style scoped>
/* Grille pleine largeur de contenu : 3 colonnes égales, 1 en mobile. */
.cards { display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--f5); margin-top: var(--f6); width: 100%; }
@media (max-width: 760px) { .cards { grid-template-columns: 1fr; } }
/* Hauteurs égales : la carte remplit toute la chaîne de couches Atropos. */
.atropos, .atropos :deep(.atropos-scale), .atropos :deep(.atropos-rotate), .atropos :deep(.atropos-inner) { display: flex; }
.atropos :deep(.atropos-scale), .atropos :deep(.atropos-rotate), .atropos :deep(.atropos-inner) { flex: 1; }
.card { flex: 1; }
/* Vignette du projet (optionnelle) : ratio fixe, recadrée, zéro arrondi. */
.card .thumb { display: block; width: calc(100% + 2 * var(--f5)); margin: calc(-1 * var(--f5)) calc(-1 * var(--f5)) var(--f4); aspect-ratio: 16 / 9; object-fit: cover; border-bottom: 1px solid var(--line); }
/* Carte en cours de drag : au-dessus de ses voisines (D4) */
.atropos.dragging { z-index: 5; }
.card {
  display: block; text-decoration: none; color: inherit;
  background: linear-gradient(160deg, rgba(4,74,179,.14), rgba(16,19,26,.72));
  border: 1px solid var(--line); padding: var(--f5); backdrop-filter: blur(8px);
  position: relative; overflow: hidden; user-select: none;
  transition: border-color .3s, scale var(--dur-fast) var(--ease-out);
}
.more { margin-top: var(--f4); padding: 0; background: none; border: 0; cursor: pointer; font-size: 11px; letter-spacing: .14em; text-transform: uppercase; color: var(--prime-ink); }
/* Le bouton couvre toute la carte : un titre ne peut pas être placé dans un <button>. */
.more::after { content: ""; position: absolute; inset: 0; }
.more:focus-visible { outline: none; }
.more:focus-visible::after { outline: 1px solid var(--prime); outline-offset: -4px; }
a.card:hover, a.card:focus-visible, .card.opens:hover, .card.opens:focus-within { border-color: var(--prime-2); scale: var(--zoom); }
a.card:focus-visible { outline: 1px solid var(--prime); outline-offset: -4px; }
@media (prefers-reduced-motion: reduce) { .card { transition: none; } a.card:hover, a.card:focus-visible, .card.opens:hover, .card.opens:focus-within { scale: 1; } }
.card::before { content: "+"; position: absolute; top: 8px; left: 10px; color: var(--prime-ink); font-family: "Geist Mono", monospace; }
.card h3 { font-family: "Space Grotesk", sans-serif; font-size: 22px; font-weight: 600; margin-bottom: 12px; }
.card p { font-size: 14px; color: var(--muted); line-height: 1.6; }
/* Thème clair : la carte passe en « verre » clair (le dégradé sombre par défaut
   jurerait sur fond clair) ; le texte reste lisible via --muted. */
:root[data-theme="light"] .card {
  background: linear-gradient(160deg, rgba(10, 143, 209, .10), rgba(255, 255, 255, .66));
}
.card .k { font-size: 11px; letter-spacing: .15em; text-transform: uppercase; color: var(--prime-ink); display: block; margin-bottom: var(--f4); }
.parrow { width: 12px; height: 12px; flex: none; }
.parrow path { fill: none; stroke: var(--prime); stroke-width: 1.4; }
.card .parrow { position: absolute; right: var(--f5); bottom: var(--f5); opacity: .5; transition: transform .3s var(--ease-out), opacity .3s; }
.card:hover .parrow, .card:focus-visible .parrow { opacity: 1; transform: translate(3px,-3px); }
</style>
