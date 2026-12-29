<script setup lang="ts">
import { DAMPING, damp } from '~/utils/motion'

/**
 * Curseur custom : point + anneau élastique + coordonnées au survol d'une cible.
 * La boucle s'endort au repos.
 * Hover fiable via elementFromPoint (couvre les enfants transformés par Atropos).
 * Client-only. Ne s'active que sur pointeur fin, et jamais en prefers-reduced-motion.
 */
const cursor = ref<HTMLElement | null>(null)
const dot = ref<HTMLElement | null>(null)
const ring = ref<HTMLElement | null>(null)
const coord = ref<HTMLElement | null>(null)
const cx = ref('000')
const cy = ref('000')
const act = ref('')

let raf = 0
onMounted(() => {
  if (!matchMedia('(pointer:fine) and (prefers-reduced-motion: no-preference)').matches) return
  const cur = cursor.value!, d = dot.value!, r = ring.value!, co = coord.value!
  const circle = r.querySelector('circle') as SVGCircleElement

  let mx = innerWidth / 2, my = innerHeight / 2
  let dx = mx, dy = my, rx = mx, ry = my
  // Position précédente de l'anneau → vélocité → squash directionnel.
  let prx = mx, pry = my
  let magnet: HTMLElement | null = null, spin = 0, frame = 0
  let last = 0, awakeUntil = 0
  let hoverEl: Element | null = null
  let curAccent = '' // couleur d'accent courante (section survolée via data-cursor-color)

  // Éveillé 600 ms après tout événement (transitions et ressorts de carte compris).
  const wake = () => {
    awakeUntil = performance.now() + 600
    if (!raf) { last = 0; raf = requestAnimationFrame(loop) }
  }
  const onMove = (e: PointerEvent) => { mx = e.clientX; my = e.clientY; wake() }
  window.addEventListener('pointermove', onMove)
  const WAKERS = ['scroll', 'pointerdown', 'pointerup', 'keyup', 'resize'] as const
  WAKERS.forEach(t => window.addEventListener(t, wake, { passive: true }))

  // Sans `:has()` (Firefox < 121) : il lèverait ici, et le curseur natif est masqué.
  const isTarget = (el: Element | null) => {
    const t = el?.closest?.('a[data-cursor], .cta, a.card, .card.opens, .atropos') ?? null
    return t?.classList.contains('atropos') && !t.querySelector('a.card, .card.opens') ? null : t
  }

  const loop = (now: number) => {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60
    last = now; frame++
    const under = document.elementFromPoint(mx, my)
    // Accent de section : couleur du curseur pilotée par [data-cursor-color]
    const accentEl = under?.closest?.('[data-cursor-color]') as HTMLElement | null
    const accent = accentEl?.getAttribute('data-cursor-color') ?? ''
    if (accent !== curAccent) {
      curAccent = accent
      cur.style.setProperty('--cur-accent', accent)
      cur.classList.toggle('accent', !!accent)
    }
    const t = isTarget(under) as HTMLElement | null
    if (t !== hoverEl) {
      hoverEl = t
      if (t) {
        cur.classList.add('hover')
        const src = (t.closest('[data-cursor]') || t.querySelector('[data-cursor]')) as HTMLElement | null
        const lbl = src?.getAttribute('data-cursor')
          ?? (t.classList.contains('card') || t.classList.contains('atropos') ? 'ouvrir' : null)
        if (lbl) { act.value = '▸ ' + lbl.toLowerCase(); cur.classList.add('labelled') }
        else cur.classList.remove('labelled')
        magnet = t.classList.contains('atropos') ? (t.querySelector('.card') as HTMLElement || t) : t
      } else { cur.classList.remove('hover', 'labelled'); magnet = null }
    }
    let tx = mx, ty = my
    if (magnet) {
      const b = magnet.getBoundingClientRect()
      tx = mx + (b.left + b.width / 2 - mx) * 0.32
      ty = my + (b.top + b.height / 2 - my) * 0.32
    }
    dx = damp(dx, tx, DAMPING.cursorDot, dt); dy = damp(dy, ty, DAMPING.cursorDot, dt)
    rx = damp(rx, tx, DAMPING.cursorRing, dt); ry = damp(ry, ty, DAMPING.cursorRing, dt)
    d.style.transform = `translate(${dx}px,${dy}px)`
    // Squash : l'anneau s'étire dans le sens du déplacement et se comprime en
    // travers, proportionnellement à sa vitesse. Se résorbe à l'arrêt (v→0).
    let ringT = `translate(${rx}px,${ry}px)`
    const vx = rx - prx, vy = ry - pry, sp = Math.hypot(vx, vy)
    const stretch = 1 + Math.min(sp / (dt * 3600), 0.5) // vitesse ramenée à 60 img/s
    const ang = sp > 0.5 ? Math.atan2(vy, vx) : 0
    ringT += ` rotate(${ang}rad) scale(${stretch.toFixed(3)}, ${(1 / stretch).toFixed(3)})`
    prx = rx; pry = ry
    r.style.transform = ringT
    co.style.transform = `translate(${rx}px,${ry}px)`
    spin = (spin + 96 * dt) % 360
    circle.style.transform = `rotate(${spin}deg)`
    circle.style.transformOrigin = '18px 18px'
    const v = Math.min(1, Math.hypot(mx - dx, my - dy) / 40)
    circle.style.strokeDashoffset = String(-(v * 40))
    if (hoverEl && frame % 2 === 0) {
      cx.value = String(Math.round(mx)).padStart(3, '0')
      cy.value = String(Math.round(my)).padStart(3, '0')
    }
    const settled = Math.hypot(tx - rx, ty - ry) < 0.1 && Math.hypot(tx - dx, ty - dy) < 0.1
    raf = settled && now > awakeUntil ? 0 : requestAnimationFrame(loop)
  }
  wake()

  onBeforeUnmount(() => {
    cancelAnimationFrame(raf)
    window.removeEventListener('pointermove', onMove)
    WAKERS.forEach(t => window.removeEventListener(t, wake))
  })
})
</script>

<template>
  <div ref="cursor" class="cursor">
    <span ref="dot" class="cur-dot" />
    <span ref="ring" class="cur-ring">
      <svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="16" /></svg>
    </span>
    <span ref="coord" class="cur-coord mono">
      x <b>{{ cx }}</b><br>y <b>{{ cy }}</b>
      <span class="act">{{ act }}</span>
    </span>
  </div>
</template>
