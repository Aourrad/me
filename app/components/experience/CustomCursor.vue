<script setup lang="ts">
/**
 * Curseur custom : point + anneau élastique + coordonnées live.
 * Hover fiable via elementFromPoint (couvre les enfants transformés par Atropos).
 * Client-only. Ne s'active que sur pointeur fin.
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
  if (!matchMedia('(pointer:fine)').matches) return
  const cur = cursor.value!, d = dot.value!, r = ring.value!, co = coord.value!
  const circle = r.querySelector('circle') as SVGCircleElement

  let mx = innerWidth / 2, my = innerHeight / 2
  let dx = mx, dy = my, rx = mx, ry = my
  let magnet: HTMLElement | null = null, spin = 0, frame = 0
  let hoverEl: Element | null = null

  const onMove = (e: PointerEvent) => { mx = e.clientX; my = e.clientY }
  window.addEventListener('pointermove', onMove)

  const isTarget = (el: Element | null) =>
    el && el.closest ? el.closest('a[data-cursor], .cta, .card, .atropos') : null

  const loop = () => {
    raf = requestAnimationFrame(loop); frame++
    const under = document.elementFromPoint(mx, my)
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
    dx += (tx - dx) * 0.35; dy += (ty - dy) * 0.35
    rx += (tx - rx) * 0.16; ry += (ty - ry) * 0.16
    d.style.transform = `translate(${dx}px,${dy}px)`
    r.style.transform = `translate(${rx}px,${ry}px)`
    co.style.transform = `translate(${rx}px,${ry}px)`
    spin = (spin + 1.6) % 360
    circle.style.transform = `rotate(${spin}deg)`
    circle.style.transformOrigin = '18px 18px'
    const v = Math.min(1, Math.hypot(mx - dx, my - dy) / 40)
    circle.style.strokeDashoffset = String(-(v * 40))
    if (frame % 2 === 0) {
      cx.value = String(Math.round(mx)).padStart(3, '0')
      cy.value = String(Math.round(my)).padStart(3, '0')
    }
  }
  raf = requestAnimationFrame(loop)

  onBeforeUnmount(() => {
    cancelAnimationFrame(raf)
    window.removeEventListener('pointermove', onMove)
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
