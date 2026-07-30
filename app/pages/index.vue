<script setup lang="ts">
import Lenis from 'lenis'
import Atropos from 'atropos'

/**
 * Page d'accueil = l'expérience one-page.
 * - Lenis pilote le scroll fluide et alimente `progress` (0..1)
 * - <ExperienceCanvas> monte le moteur WebGL (client-only) et lit `progress`
 * - Les sections sont du VRAI DOM (SEO) superposé au canvas
 * - Atropos anime les cartes de la section Suite
 *
 * En production, le contenu des sections viendra du CMS (API Laravel) via
 * useFetch ; ici il est en dur pour le prototype.
 */

useHead({ title: 'ÉPURE — Studio · Ingénierie & design' })
useSeoMeta({
  description:
    "Studio d'ingénierie et de design. Plateformes, portails d'authentification, infrastructures GitOps et expériences web sur mesure.",
  ogTitle: 'ÉPURE — Studio',
  ogType: 'website',
})

// Affichage des HUD de diagnostic réservé à `?debug` dans l'URL
const debug = useDebugFlag()

// Thème clair / sombre (état partagé, persistant — voir useTheme)
const { theme, toggle: toggleTheme } = useTheme()

// Progression de scroll partagée avec le canvas WebGL du layout (état persistant)
const progress = useScrollProgress()
// Hauteur du footer (révélation) : sert de marge basse au bloc .content ET on la
// retranche du scroll utile pour que progress atteigne 1 à la fin de la dernière
// section (pas pendant la révélation du footer).
const footerH = ref(0)
// Passe à true quand le footer commence à se dévoiler → lance l'animation du wordmark.
const footerRevealed = ref(false)

// Menu + scroll-spy : `active` suit la section qui traverse le centre du viewport
const navLinks = [
  { id: 's0', label: 'Studio' },
  { id: 's1', label: 'Fondation' },
  { id: 'plan', label: 'Méthode' },
  { id: 's2', label: 'Preuve' },
  { id: 's3', label: 'Suite' },
]
const active = ref('s0')
// Menu mobile plein écran (A6)
const menuOpen = ref(false)
// Étape active du scrollytelling MÉTHODE (0..2), pilotée par le scroll (C4)
const methodStep = ref(0)
function navClick(e: MouseEvent, id: string) { scrollToSection(e, `#${id}`); menuOpen.value = false }

const services = [
  { k: 'CUSTODY · SRV.01', h: 'Plateformes', p: "Portails clients, SSO Keycloak, back-office autonome, API documentée." },
  { k: 'EXPERIENCE · SRV.02', h: 'Expériences', p: 'WebGL, motion design, direction artistique. Le sur-mesure premium.' },
  { k: 'NETWORK · SRV.03', h: 'Infrastructure', p: 'Docker, Kubernetes, GitOps, CI/CD. Robuste, évolutif, monitoré.' },
]
const steps = [
  { n: '01', b: 'Cadrage', p: "On isole le vrai problème métier avant d'écrire une ligne de code." },
  { n: '02', b: 'Architecture', p: 'Systèmes modulaires, testés, documentés — pensés pour évoluer.' },
  { n: '03', b: 'Livraison', p: 'Mise en production, monitoring, transfert de compétences.' },
]

// Nom d'étape affiché dans le HUD du blueprint (visuel MÉTHODE), indexé par methodStep.
const stageNames = ['CADRAGE', 'ARCHITECTURE', 'LIVRAISON']

// Stack technique (section PREUVE) : chaque techno déplie sa description au survol.
const trust = [
  { k: 'DOCKER', d: 'Conteneurs reproductibles, du poste à la production.' },
  { k: 'KUBERNETES', d: 'Orchestration, montée en charge, auto-réparation.' },
  { k: 'KEYCLOAK', d: 'SSO, OIDC, identités centralisées et sécurisées.' },
  { k: 'NUXT', d: 'SSR, SEO, front WebGL performant et typé.' },
  { k: 'LARAVEL', d: 'API robuste, back-office, écosystème mûr.' },
  { k: 'GITOPS', d: 'Déploiement déclaratif, versionné, auditable.' },
]

// Aperçu du Journal sur l'accueil (3 articles récents → /articles).
// API CMS avec repli mock ; non-awaité (Nuxt résout l'asyncData au SSR) pour ne
// pas décaler l'enregistrement des hooks onMounted de cette grosse page.
const journalBase = resolveApiBase()
const { data: journal } = useAsyncData('home-journal', async () => (await fetchArticleList(journalBase)).slice(0, 3))

let lenis: Lenis | null = null
onMounted(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  // Sous-progression du scrollytelling MÉTHODE : 0..1 sur la portée épinglée de
  // la section → étape 0/1/2. Recalculée à chaque scroll (C4).
  const updateMethod = () => {
    const el = document.querySelector<HTMLElement>('.plan-sec')
    if (!el) return
    const total = el.offsetHeight - innerHeight
    const p = total > 0 ? Math.min(1, Math.max(0, -el.getBoundingClientRect().top / total)) : 0
    methodStep.value = Math.min(2, Math.floor(p * 3))
  }
  if (!reduce) {
    lenis = new Lenis({ lerp: 0.08, smoothWheel: true })
    const raf = (t: number) => { lenis!.raf(t); requestAnimationFrame(raf) }
    requestAnimationFrame(raf)
    lenis.on('scroll', () => {
      const max = document.body.scrollHeight - innerHeight - footerH.value
      progress.value = max > 0 ? Math.min(1, lenis!.scroll / max) : 0
      const fullMax = document.body.scrollHeight - innerHeight
      if (footerH.value > 0 && lenis!.scroll > fullMax - footerH.value * 0.8) footerRevealed.value = true
      updateMethod()
    })
  } else {
    const onScroll = () => {
      const max = document.body.scrollHeight - innerHeight - footerH.value
      progress.value = max > 0 ? Math.min(1, scrollY / max) : 0
      const fullMax = document.body.scrollHeight - innerHeight
      if (footerH.value > 0 && scrollY > fullMax - footerH.value * 0.8) footerRevealed.value = true
      updateMethod()
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    onBeforeUnmount(() => window.removeEventListener('scroll', onScroll))
  }

  // Révélation du footer : la marge basse de .content = hauteur du footer épinglé.
  // On mesure et on suit les changements (responsive, chargement des polices).
  const contentEl = document.querySelector<HTMLElement>('.content')
  const ftrEl = document.querySelector<HTMLElement>('.ftr')
  if (contentEl && ftrEl) {
    const measure = () => {
      footerH.value = ftrEl.offsetHeight
      contentEl.style.setProperty('--footer-h', `${footerH.value}px`)
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(ftrEl)
    onBeforeUnmount(() => ro.disconnect())
  }

  // Atropos sur les cartes
  if (!reduce) {
    document.querySelectorAll<HTMLElement>('.atropos').forEach(el =>
      Atropos({ el, activeOffset: 30, shadow: false, highlight: false, rotateXMax: 9, rotateYMax: 9 }),
    )
  }

  // Éléments magnétiques (B3) : le CTA et les liens de nav sont attirés vers le
  // curseur à l'approche (les cartes gardent leur tilt Atropos). Un seul
  // pointermove global itère la petite liste. Off en reduced-motion / pointeur
  // grossier — la transition CSS ramène l'élément à sa place au relâchement.
  if (!reduce && matchMedia('(pointer:fine)').matches) {
    const magnets = [...document.querySelectorAll<HTMLElement>('.cta, .nav a')]
    const onMagnet = (e: PointerEvent) => {
      for (const el of magnets) {
        const r = el.getBoundingClientRect()
        const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2)
        const reach = Math.max(r.width, r.height) / 2 + 80
        const dist = Math.hypot(dx, dy)
        if (dist < reach) {
          const f = (1 - dist / reach) * 0.4
          el.style.transform = `translate(${(dx * f).toFixed(1)}px, ${(dy * f).toFixed(1)}px)`
        } else if (el.style.transform) {
          el.style.transform = ''
        }
      }
    }
    window.addEventListener('pointermove', onMagnet, { passive: true })
    onBeforeUnmount(() => window.removeEventListener('pointermove', onMagnet))
  }

  // Scroll-spy : la section qui croise le centre du viewport devient active.
  // rootMargin -50%/-50% réduit la zone d'observation à une ligne au milieu ;
  // une seule section pleine hauteur la traverse à la fois.
  const spy = new IntersectionObserver(
    (es) => es.forEach(e => { if (e.isIntersecting) active.value = e.target.id }),
    { rootMargin: '-50% 0px -50% 0px', threshold: 0 },
  )
  navLinks.forEach(l => { const el = document.getElementById(l.id); if (el) spy.observe(el) })
  onBeforeUnmount(() => spy.disconnect())

  // Navigation clavier : ↑/k = section précédente, ↓/j = suivante, Échap = haut.
  // Ignorée si un champ a le focus ou si une touche de modification est enfoncée.
  const onKey = (e: KeyboardEvent) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return
    const tag = (e.target as HTMLElement | null)?.tagName ?? ''
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(tag)) return
    const here = Math.max(0, navLinks.findIndex(l => l.id === active.value))
    if (e.key === 'ArrowDown' || e.key === 'j') { e.preventDefault(); goToIndex(here + 1) }
    else if (e.key === 'ArrowUp' || e.key === 'k') { e.preventDefault(); goToIndex(here - 1) }
    else if (e.key === 'Escape') { e.preventDefault(); if (menuOpen.value) menuOpen.value = false; else goToIndex(0) }
  }
  window.addEventListener('keydown', onKey)
  onBeforeUnmount(() => window.removeEventListener('keydown', onKey))

  // Révélation du plan « Méthode »
  const plan = document.querySelector('.plan-sec')
  if (plan) {
    const io = new IntersectionObserver((es, ob) => {
      es.forEach(e => { if (e.isIntersecting) { plan.classList.add('in'); ob.disconnect() } })
    }, { threshold: 0.1 }) // section haute (280vh) → seuil bas pour déclencher tôt
    io.observe(plan)
    onBeforeUnmount(() => io.disconnect())
  }

  // Parallaxe curseur du visuel « Méthode » (couches de profondeur + halo).
  // Décoratif → désactivé en prefers-reduced-motion (le hover CSS reste, statique).
  if (!reduce) {
    const pv = plan?.querySelector<HTMLElement>('.plan-visual')
    if (pv) {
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
  }

  // Cartes à ressort (D4) : on saisit et on lance une carte ; un ressort 2D
  // amorti (maison) la ramène à sa place avec un léger rebond. On translate le
  // conteneur .atropos (Atropos, lui, transforme les couches internes → aucun
  // conflit). Souris uniquement, désactivé en reduced-motion.
  if (!reduce && matchMedia('(pointer:fine)').matches) {
    const clamp = (v: number) => Math.max(-4000, Math.min(4000, v))
    const cleanups: Array<() => void> = []
    document.querySelectorAll<HTMLElement>('.cards .atropos').forEach((el) => {
      let x = 0, y = 0, vx = 0, vy = 0, dragging = false, moved = false
      let baseX = 0, baseY = 0, lastT = 0, raf = 0, last = 0
      const k = 190, c = 20 // raide et proche du critique → rebond bref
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
        lastT = performance.now(); el.setPointerCapture(e.pointerId); el.classList.add('dragging'); start()
      }
      const onMove = (e: PointerEvent) => {
        if (!dragging) return
        const now = performance.now(), dt = Math.max(0.001, (now - lastT) / 1000); lastT = now
        const nx = e.clientX - baseX, ny = e.clientY - baseY
        vx = clamp((nx - x) / dt); vy = clamp((ny - y) / dt); x = nx; y = ny
        if (Math.abs(x) + Math.abs(y) > 4) moved = true
      }
      const onUp = (e: PointerEvent) => {
        if (!dragging) return
        dragging = false; el.classList.remove('dragging')
        try { el.releasePointerCapture(e.pointerId) } catch { /* déjà relâché */ }
      }
      // Empêche la navigation de l'ancre si la carte a été déplacée (pas un clic).
      const onClick = (e: MouseEvent) => { if (moved) { e.preventDefault(); e.stopPropagation() } }
      el.addEventListener('pointerdown', onDown)
      el.addEventListener('pointermove', onMove)
      el.addEventListener('pointerup', onUp)
      el.addEventListener('pointercancel', onUp)
      el.addEventListener('click', onClick, true)
      cleanups.push(() => {
        cancelAnimationFrame(raf)
        el.removeEventListener('pointerdown', onDown)
        el.removeEventListener('pointermove', onMove)
        el.removeEventListener('pointerup', onUp)
        el.removeEventListener('pointercancel', onUp)
        el.removeEventListener('click', onClick, true)
      })
    })
    onBeforeUnmount(() => cleanups.forEach(fn => fn()))
  }
})

onBeforeUnmount(() => lenis?.destroy())

/**
 * Navigation fluide au clic sur le menu.
 * On intercepte l'ancre pour passer par Lenis : le scroll s'anime en douceur,
 * ce qui fait glisser le CameraRig et morpher le nuage de particules — l'effet
 * de parallax naît de cette progression continue plutôt que d'un saut natif.
 * En `prefers-reduced-motion` (pas d'instance Lenis), on laisse l'ancre native.
 */
// easeInOutCubic : départ et arrivée amortis, cœur du trajet rapide
const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

function scrollToSection(e: MouseEvent, target: string) {
  if (!lenis) return
  e.preventDefault()
  lenis.scrollTo(target, { duration: 1.5, easing: easeInOutCubic })
}

/**
 * Saut vers une section par son index dans `navLinks`.
 * Utilise Lenis (scroll animé) si disponible, sinon `scrollIntoView` natif
 * (chemin prefers-reduced-motion). Sert à la navigation clavier.
 */
function goToIndex(i: number) {
  const idx = Math.max(0, Math.min(navLinks.length - 1, i))
  const id = navLinks[idx].id
  if (lenis) lenis.scrollTo(`#${id}`, { duration: 1.2, easing: easeInOutCubic })
  else document.getElementById(id)?.scrollIntoView()
}

// Partagé avec les composants enfants (footer) pour un scroll fluide cohérent.
// Fallback natif conservé si Lenis absent (prefers-reduced-motion).
provide('smoothScroll', scrollToSection)
</script>

<template>
  <div>
    <a class="skip mono" href="#s0" @click="scrollToSection($event, '#s0')">Aller au contenu</a>
    <div class="content">
    <!-- Le canvas WebGL vit DANS .content : au-dessus de son fond opaque, sous
         les sections transparentes → les particules sont visibles à travers les
         sections (le curseur et le grain, eux, sont dans le layout). -->
    <ClientOnly>
      <ExperienceCanvas :progress="progress" />
    </ClientOnly>

    <!-- Voile de fondu en haut : le contenu qui défile s'efface (fondu vers le
         fond) avant de passer derrière le header → plus de chevauchement, nav et
         contenu restent lisibles. Sous la nav (z41), au-dessus des sections (z10). -->
    <div class="top-fade" aria-hidden="true" />

    <!-- Barre de progression de scroll : largeur = progress (0..1) -->
    <div class="scroll-bar" aria-hidden="true"><span :style="{ transform: `scaleX(${progress})` }" /></div>

    <nav class="nav mono">
      <a
        v-for="l in navLinks" :key="l.id"
        :href="`#${l.id}`" :class="{ active: active === l.id }"
        data-cursor="Aller" @click="scrollToSection($event, `#${l.id}`)"
      >{{ l.label }}</a>
    </nav>

    <!-- Bascule de thème clair / sombre (switch carré, zéro border-radius) -->
    <button
      class="theme-toggle" :class="{ light: theme === 'light' }" type="button"
      role="switch" :aria-checked="theme === 'light'"
      :aria-label="theme === 'light' ? 'Activer le thème sombre' : 'Activer le thème clair'"
      data-cursor="Thème" @click="toggleTheme"
    >
      <svg class="tt-ico tt-sun" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="4.2" />
        <g class="tt-rays"><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5 5l2.1 2.1M16.9 16.9L19 19M19 5l-2.1 2.1M7.1 16.9L5 19" /></g>
      </svg>
      <span class="tt-thumb" aria-hidden="true" />
      <svg class="tt-ico tt-moon" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M20 14.5A8 8 0 1 1 9.5 4a6.3 6.3 0 0 0 10.5 10.5z" />
      </svg>
    </button>

    <!-- Bouton + menu plein écran (mobile uniquement, A6) -->
    <button
      class="nav-toggle" :class="{ open: menuOpen }" type="button"
      :aria-expanded="menuOpen" aria-label="Menu" @click="menuOpen = !menuOpen"
    ><span /><span /></button>
    <nav class="nav-sheet mono" :class="{ open: menuOpen }" aria-label="Navigation mobile">
      <a
        v-for="l in navLinks" :key="`m-${l.id}`"
        :href="`#${l.id}`" :class="{ active: active === l.id }" @click="navClick($event, l.id)"
      >{{ l.label }}</a>
    </nav>

    <!-- Rail latéral : miroir décoratif de la nav (aria-hidden), points carrés
         synchronisés au scroll-spy, clic = scroll fluide. Masqué en mobile. -->
    <aside class="rail" aria-hidden="true">
      <a
        v-for="l in navLinks" :key="`rail-${l.id}`"
        :href="`#${l.id}`" :class="{ active: active === l.id }" :data-label="l.label"
        tabindex="-1" data-cursor="Aller" @click="scrollToSection($event, `#${l.id}`)"
      ><span class="rail-dot" /></a>
    </aside>

    <!-- HUD debug : progression de scroll (visible seulement avec ?debug) -->
    <div v-if="debug" class="hud-scroll mono" aria-hidden="true">{{ Math.round(progress * 100) }}%</div>

    <main>
      <SectionBlock
        id="s0" kicker="§00 · STUDIO · INGÉNIERIE & DESIGN"
        title="Infrastructure numérique sur mesure."
        lead="Une couche unifiée qui transforme le complexe en évident : de l'architecture à l'expérience, dans un seul système cohérent. Faites défiler pour traverser la matière."
      />

      <SectionBlock
        id="s1" align="r" kicker="FONDATION"
        title="Pensée pour des workflows exigeants."
        lead="Plateformes, portails d'authentification centralisée, infrastructures GitOps. Chaque composant est modulaire et conçu pour le contrôle — l'ordre naît de la maîtrise, pas de l'effet."
      />

      <!-- Section MÉTHODE : épinglée (scrollytelling), 3 beats = 3 étapes (C4) -->
      <section id="plan" class="plan-sec">
        <div class="plan-sticky">
          <div class="plan-grid">
            <!-- Blueprint système : schéma d'architecture qui s'assemble au fil
                 des 3 étapes (01 cadrage → 02 architecture → 03 livraison). -->
            <div
              class="plan-visual"
              :class="{ ge1: methodStep >= 1, ge2: methodStep >= 2 }"
              :style="{ '--step': methodStep }" aria-hidden="true"
            >
              <div class="pv-grid" />

              <div class="bp-hud mono">
                <span>SYS.MAP</span>
                <span class="bp-stage-name"><i class="bp-live" />{{ stageNames[methodStep] }}</span>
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
                <span>NODE {{ methodStep + 1 }}/3</span>
                <span class="bp-foot-r">{{ methodStep === 2 ? '● DÉPLOYÉ' : '▷ BUILD' }}</span>
              </div>
            </div>
            <div class="plan-copy">
              <div class="kicker mono">MÉTHODE · {{ String(methodStep + 1).padStart(2, '0') }} / 03</div>
              <h2 class="plan-title">Du signal à la structure.</h2>
              <ol class="steps">
                <li v-for="(s, i) in steps" :key="s.n" :class="{ on: i === methodStep }">
                  <span class="sn mono">{{ s.n }}</span>
                  <div><b>{{ s.b }}</b><p>{{ s.p }}</p></div>
                </li>
              </ol>
            </div>
          </div>
        </div>
      </section>

      <SectionBlock id="s2" align="c" invert cursor-color="#6C4BFF" kicker="PREUVE" title="Mesurable, du concept au pixel.">
        <div class="trust mono">
          <button v-for="t in trust" :key="t.k" class="trust-i" type="button">
            <span class="trust-k">{{ t.k }}</span>
            <span class="trust-d">{{ t.d }}</span>
          </button>
        </div>
      </SectionBlock>

      <SectionBlock
        id="s3" align="c" kicker="SUITE"
        title="Un ensemble complet, configurable."
        lead="De la conception à la mise en production, une suite de compétences pensée pour s'intégrer à vos systèmes existants."
      >
        <div class="cards">
          <div v-for="s in services" :key="s.k" class="atropos" data-atropos>
            <div class="atropos-scale"><div class="atropos-rotate"><div class="atropos-inner">
              <a class="card" href="#s3" data-cursor="Ouvrir">
                <span class="k mono">{{ s.k }}</span>
                <h3 data-atropos-offset="4">{{ s.h }}</h3>
                <p data-atropos-offset="2">{{ s.p }}</p>
                <svg class="parrow" viewBox="0 0 12 12" data-atropos-offset="6" aria-hidden="true">
                  <path d="M2 6h5M5 3h3v3M5 9h3V6" shape-rendering="crispEdges" />
                </svg>
              </a>
            </div></div></div>
          </div>
        </div>
        <a class="cta" href="#s3" data-cursor="Envoyer">
          Démarrer un projet
          <svg class="parrow lg" viewBox="0 0 12 12" aria-hidden="true">
            <path d="M2 6h5M5 3h3v3M5 9h3V6" shape-rendering="crispEdges" />
          </svg>
        </a>
      </SectionBlock>

      <!-- Aperçu du Journal : découverte visuelle vers la page de lecture -->
      <section id="journal" class="jr">
        <div class="jr-head">
          <div>
            <div class="kicker mono">JOURNAL</div>
            <h2 class="jr-title">Les notes du studio.</h2>
          </div>
          <NuxtLink class="jr-all mono" to="/articles" data-cursor="Ouvrir">Voir le journal →</NuxtLink>
        </div>
        <div class="jr-grid">
          <ArticleCard v-for="a in journal ?? []" :key="a.slug" :article="a" />
        </div>
      </section>
    </main>
    </div>

    <SiteFooter :revealed="footerRevealed" />
  </div>
</template>

<style scoped>
/* Bloc de contenu opaque au-dessus du footer épinglé : il masque le footer
   pendant le scroll et le dévoile via sa marge basse (= hauteur du footer). */
.content {
  position: relative;
  z-index: 1;
  background: var(--bg);
  margin-bottom: var(--footer-h, 0px);
}
/* <main> chevauche le calque de fond sticky (100vh de flux) : on le remonte
   d'autant. Résultat : les sections défilent AU-DESSUS du canvas, qui reste
   contraint par .content et se libère en fin de page pour révéler le footer. */
.content > main {
  margin-top: -100vh;
}
/* Barre de progression : fine ligne en haut, remplie proportionnellement au
   scroll. Le <span> est mis à l'échelle en X (composité GPU) via un style inline. */
/* Voile de fondu haut : opaque (fond) sous le header puis transparent → le
   contenu défilant disparaît en fondu au lieu de chevaucher la nav. Thémé. */
.top-fade {
  position: fixed; top: 0; left: 0; right: 0; height: 160px; z-index: 40;
  pointer-events: none;
  background: linear-gradient(to bottom, var(--bg) 0, var(--bg) 30%, transparent 100%);
}
@media (max-width: 760px) { .top-fade { height: 120px; } }
.scroll-bar {
  position: fixed; top: 0; left: 0; width: 100%; height: 2px; z-index: 45;
  background: var(--line); pointer-events: none;
}
.scroll-bar span {
  display: block; height: 100%; width: 100%; transform-origin: left;
  background: linear-gradient(90deg, var(--prime), var(--prime-2));
  box-shadow: 0 0 8px rgba(0, 229, 199, .5);
}
.nav {
  position: fixed; top: var(--f4); left: 50%; transform: translateX(-50%); z-index: 41;
  display: flex; gap: var(--f5); font-size: 12px; letter-spacing: .1em; text-transform: uppercase; color: var(--ink-dim);
}
.nav a { text-decoration: none; position: relative; padding: 4px 0; transition: color .3s, transform .25s cubic-bezier(.16,1,.3,1); }
.nav a::after {
  content: ""; position: absolute; left: 0; bottom: 0; height: 1px; width: 100%; background: var(--prime);
  transform: scaleX(0); transform-origin: left; transition: transform .4s cubic-bezier(.16,1,.3,1);
}
.nav a:hover, .nav a.active { color: var(--ink); }
.nav a:hover::after, .nav a.active::after { transform: scaleX(1); }
/* Focus clavier visible (contour net, respecte le zéro border-radius) */
.nav a:focus-visible { outline: 1px solid var(--prime); outline-offset: 4px; color: var(--ink); }
/* Lien d'évitement : hors écran, révélé au focus clavier */
.skip {
  position: fixed; top: 8px; left: 8px; z-index: 60;
  padding: 8px 14px; font-size: 12px; letter-spacing: .08em; text-transform: uppercase;
  background: var(--prime); color: #060810; text-decoration: none;
  transform: translateY(-160%); transition: transform .25s cubic-bezier(.16,1,.3,1);
}
.skip:focus-visible { transform: translateY(0); outline: none; }
@media (prefers-reduced-motion: reduce) { .skip { transition: none; } }
/* Bascule de thème : switch carré (zéro border-radius). Soleil à gauche, lune à
   droite ; le curseur glisse sur le thème actif, l'icône active s'illumine. */
.theme-toggle {
  position: fixed; top: var(--f4); right: var(--f4); z-index: 42;
  width: 58px; height: 26px; display: flex; align-items: center; justify-content: space-between;
  padding: 0 6px; border: 1px solid var(--line); background: color-mix(in srgb, var(--bg) 55%, transparent);
  -webkit-backdrop-filter: blur(8px); backdrop-filter: blur(8px);
  transition: border-color .3s, background .3s;
}
.theme-toggle:focus-visible { outline: 1px solid var(--prime); outline-offset: 3px; }
.tt-ico { position: relative; z-index: 1; width: 13px; height: 13px; display: block;
  fill: none; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round;
  transition: stroke .3s, opacity .3s; }
.tt-sun { stroke: var(--ink-dim); opacity: .55; }
.tt-moon { stroke: var(--prime); opacity: 1; }
.theme-toggle.light .tt-sun { stroke: var(--amber); opacity: 1; }
.theme-toggle.light .tt-moon { stroke: var(--ink-dim); opacity: .55; }
.tt-thumb {
  position: absolute; top: 50%; left: 3px; width: 18px; height: 18px; z-index: 0;
  background: color-mix(in srgb, var(--prime) 26%, transparent);
  transform: translateY(-50%) translateX(31px);
  transition: transform .34s cubic-bezier(.16,1,.3,1), background .3s;
}
.theme-toggle.light .tt-thumb { background: color-mix(in srgb, var(--amber) 28%, transparent); transform: translateY(-50%) translateX(0); }
@media (prefers-reduced-motion: reduce) { .tt-thumb { transition: none; } }
/* Rail de sections (A3) : colonne de points carrés à droite, label au survol.
   Zéro border-radius (points carrés). Masqué sous 760px. */
.rail {
  position: fixed; right: var(--f4); top: 50%; transform: translateY(-50%); z-index: 41;
  display: flex; flex-direction: column; gap: 18px; align-items: center;
}
.rail a { position: relative; display: block; padding: 5px; }
.rail-dot {
  display: block; width: 7px; height: 7px; background: var(--ink-dim);
  transition: background .3s, transform .3s, box-shadow .3s;
}
.rail a:hover .rail-dot { background: var(--prime); }
.rail a.active .rail-dot { background: var(--prime); box-shadow: 0 0 8px var(--prime); transform: scale(1.3); }
.rail a::before {
  content: attr(data-label); position: absolute; right: 22px; top: 50%; transform: translateY(-50%);
  font-family: "Geist Mono", monospace; font-size: 10px; letter-spacing: .12em; text-transform: uppercase;
  color: var(--ink-dim); opacity: 0; white-space: nowrap; pointer-events: none; transition: opacity .3s, color .3s;
}
.rail a:hover::before { opacity: 1; color: var(--ink); }
@media (max-width: 760px) { .rail { display: none; } }
.hud-scroll {
  position: fixed; top: calc(var(--f4) + 36px); right: var(--f4); z-index: 41;
  font-size: 12px; letter-spacing: .1em; color: var(--ink-dim);
  pointer-events: none; user-select: none;
}
/* Burger + menu plein écran (A6) : masqués par défaut, actifs en mobile. */
.nav-toggle { display: none; }
.nav-sheet { display: none; }
/* Mobile : nav horizontale remplacée par burger + sheet, HUD renvoyés en bas */
@media (max-width: 760px) {
  .nav { display: none; }
  .nav-toggle {
    display: flex; flex-direction: column; justify-content: center; gap: 5px;
    position: fixed; top: 12px; right: 16px; z-index: 60; width: 34px; height: 34px;
    padding: 0 7px; background: rgba(6,8,16,.5); border: 1px solid var(--line); cursor: pointer;
  }
  .nav-toggle span { display: block; height: 1.5px; width: 100%; background: var(--ink); transition: transform .3s, opacity .3s; }
  .nav-toggle.open span:first-child { transform: translateY(3.25px) rotate(45deg); }
  .nav-toggle.open span:last-child { transform: translateY(-3.25px) rotate(-45deg); }
  .nav-sheet {
    display: flex; flex-direction: column; justify-content: center; gap: var(--f5);
    position: fixed; inset: 0; z-index: 55; padding: var(--pad-x);
    background: rgba(6,8,16,.9); backdrop-filter: blur(14px);
    opacity: 0; pointer-events: none; transform: translateY(-8px);
    transition: opacity .35s cubic-bezier(.16,1,.3,1), transform .35s cubic-bezier(.16,1,.3,1);
  }
  .nav-sheet.open { opacity: 1; pointer-events: auto; transform: none; }
  .nav-sheet a {
    font-family: "Space Grotesk", sans-serif; font-size: clamp(28px, 9vw, 44px); font-weight: 600;
    letter-spacing: -.02em; color: var(--ink-dim); text-decoration: none; transition: color .3s;
  }
  .nav-sheet a.active, .nav-sheet a:hover { color: var(--ink); }
  .hud-scroll { top: auto; bottom: var(--f4); left: var(--f4); right: auto; }
  /* À gauche du burger pour ne pas le recouvrir */
  .theme-toggle { top: 16px; right: 60px; }
}
@media (prefers-reduced-motion: reduce) {
  .nav-sheet { transition: none; }
  .nav-toggle span { transition: none; }
}

.trust {
  /* row-gap large : réserve la bande où la description descend (hors flux) pour
     que l'affichage/survol ne pousse jamais la rangée suivante → aucun saut. */
  display: flex; gap: 56px var(--f6); flex-wrap: wrap; justify-content: center;
  align-items: flex-start; margin-top: var(--f6);
  /* Bande réservée sous la rangée : la description (hors flux) y descend sans
     jamais toucher le bord du panneau (overflow hidden) ni pousser quoi que ce soit. */
  padding-bottom: 3.4em;
  font-size: 12px; letter-spacing: .24em; color: var(--ink-dim);
}
/* Chaque techno = bouton qui révèle sa description au survol / focus clavier.
   <button> réinitialisé pour hériter du style mono, zéro border-radius. */
.trust-i {
  appearance: none; -webkit-appearance: none; background: none; border: 0; padding: 0; margin: 0;
  font: inherit; letter-spacing: inherit; color: inherit; cursor: pointer;
  position: relative; /* ancre la description absolue */
  display: flex; flex-direction: column; align-items: center; text-align: center;
}
.trust-i:hover, .trust-i:focus-visible { z-index: 3; } /* description au-dessus des voisines */
.trust-k { position: relative; padding-bottom: 6px; text-transform: uppercase; transition: color .3s ease; }
.trust-k::after {
  content: ""; position: absolute; left: 0; bottom: 0; width: 0; height: 1px; background: var(--prime);
  transition: width .4s cubic-bezier(.16,1,.3,1);
}
/* Description HORS FLUX (position absolue) : sa révélation n'impacte aucun autre
   élément → pas de reflow, pas de saut. Seuls opacity + léger glissement animent. */
.trust-d {
  position: absolute; top: calc(100% + 8px); left: 50%; z-index: 2; width: 26ch;
  opacity: 0; transform: translateX(-50%) translateY(-4px); pointer-events: none;
  font-size: 11px; letter-spacing: .015em; text-transform: none; line-height: 1.5;
  color: var(--muted); text-wrap: balance;
  transition: opacity .4s ease, transform .45s cubic-bezier(.16,1,.3,1);
}
.trust-i:hover .trust-k, .trust-i:focus-visible .trust-k { color: var(--prime); }
.trust-i:hover .trust-k::after, .trust-i:focus-visible .trust-k::after { width: 100%; }
.trust-i:hover .trust-d, .trust-i:focus-visible .trust-d { opacity: 1; transform: translateX(-50%) translateY(0); }
.trust-i:focus-visible { outline: none; }
.trust-i:focus-visible .trust-k { outline: 1px solid var(--prime); outline-offset: 4px; }
/* Section inversée (B4) : couleurs héritées des variables du panneau
   (--panel-*, définies sur .sec-inner et thémées) → suivent l'inversion. */
.sec.inv .trust { color: var(--panel-trust); }
.sec.inv .trust-k::after { background: var(--panel-accent); }
.sec.inv .trust-i:hover .trust-k, .sec.inv .trust-i:focus-visible .trust-k { color: var(--panel-accent); }
.sec.inv .trust-d { color: var(--panel-trust-d); }
@media (prefers-reduced-motion: reduce) {
  .trust-d, .trust-k, .trust-k::after { transition: none; }
}
@media (max-width: 760px) {
  .trust { gap: var(--f5); margin-top: var(--f5); font-size: 11px; letter-spacing: .18em; }
}

/* Scrollytelling (C4) : la section est haute (3 beats) et son contenu reste
   épinglé (sticky) le temps qu'on la traverse ; methodStep suit la position. */
.plan-sec { position: relative; z-index: 10; height: 280vh; }
.plan-sticky {
  position: sticky; top: 0; height: 100vh; height: 100svh;
  display: flex; align-items: center; padding: var(--f6) var(--pad-x);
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
.kicker { display: inline-flex; align-items: center; gap: 14px; font-size: 12px; letter-spacing: .32em; text-transform: uppercase; color: var(--iris-soft); margin-bottom: var(--f4); }
.kicker::before { content: ""; width: 34px; height: 1px; background: var(--prime-2); }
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
.steps p { font-size: 14px; color: var(--muted); line-height: 1.55; max-width: 34ch; }
.steps li::before { content: ""; position: absolute; left: 0; top: 6px; bottom: calc(-1 * var(--f4)); width: 1px; background: linear-gradient(var(--prime), transparent); }
.steps li:last-child::before { display: none; }
@media (max-width: 860px) {
  /* Mobile : pas d'épinglage, la section reprend un flux normal empilé */
  .plan-sec { height: auto; }
  .plan-sticky { position: static; height: auto; padding: var(--f6) var(--pad-x); }
  .plan-grid { grid-template-columns: 1fr; gap: var(--f5); }
  .plan-visual { height: 34vh; }
}

.cards { display: flex; gap: var(--f5); margin-top: var(--f6); flex-wrap: wrap; justify-content: center; }
.atropos { width: min(300px, 100%); }
/* Carte en cours de drag : au-dessus de ses voisines (D4) */
.atropos.dragging { z-index: 5; }
.card {
  display: block; text-decoration: none; color: inherit;
  background: linear-gradient(160deg, rgba(4,74,179,.14), rgba(16,19,26,.72));
  border: 1px solid var(--line); padding: var(--f5); backdrop-filter: blur(8px);
  position: relative; overflow: hidden; transition: border-color .3s; user-select: none;
}
.card:hover { border-color: var(--prime-2); }
.card::before { content: "+"; position: absolute; top: 8px; left: 10px; color: var(--prime); font-family: "Geist Mono", monospace; }
.card h3 { font-family: "Space Grotesk", sans-serif; font-size: 22px; font-weight: 600; margin-bottom: 12px; }
.card p { font-size: 14px; color: var(--muted); line-height: 1.6; }
/* Thème clair : la carte passe en « verre » clair (le dégradé sombre par défaut
   jurerait sur fond clair) ; le texte reste lisible via --muted. */
:root[data-theme="light"] .card {
  background: linear-gradient(160deg, rgba(10, 143, 209, .10), rgba(255, 255, 255, .66));
}
.card .k { font-size: 11px; letter-spacing: .15em; text-transform: uppercase; color: var(--prime); display: block; margin-bottom: var(--f4); }
.parrow { width: 12px; height: 12px; flex: none; }
.parrow path { fill: none; stroke: var(--prime); stroke-width: 1.4; }
.card .parrow { position: absolute; right: var(--f5); bottom: var(--f5); opacity: .5; transition: transform .3s cubic-bezier(.16,1,.3,1), opacity .3s; }
.card:hover .parrow { opacity: 1; transform: translate(3px,-3px); }
.cta {
  margin: var(--f6) auto 0; display: inline-flex; align-items: center; gap: 12px;
  background: var(--prime); color: #060810; font-weight: 500; font-size: 15px; padding: 16px 32px;
  text-decoration: none; clip-path: polygon(0 0, calc(100% - 12px) 0, 100% 12px, 100% 100%, 0 100%);
  transition: background .2s, transform .25s cubic-bezier(.16,1,.3,1);
}
.cta:hover { background: var(--prime-2); }
.parrow.lg { width: 14px; height: 14px; } .parrow.lg path { stroke: #060810; }

/* Aperçu du Journal (accueil) */
.jr { position: relative; z-index: 10; padding: var(--f7) var(--pad-x); }
.jr-head {
  display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between;
  gap: var(--f4); max-width: 1200px; margin: 0 auto var(--f6);
}
.jr-title {
  font-family: "Space Grotesk", sans-serif; font-weight: 600; letter-spacing: -.03em;
  font-size: clamp(28px, 4vw, 46px); line-height: 1.05; color: var(--ink); margin-top: 4px;
}
.jr-all {
  font-size: 12px; letter-spacing: .14em; text-transform: uppercase; color: var(--prime);
  text-decoration: none; white-space: nowrap; transition: color .3s ease, letter-spacing .3s ease;
}
.jr-all:hover { letter-spacing: .22em; }
.jr-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; max-width: 1200px; margin: 0 auto; }
@media (max-width: 900px) { .jr-grid { grid-template-columns: 1fr 1fr; } }
@media (max-width: 600px) { .jr-grid { grid-template-columns: 1fr; } }
</style>
