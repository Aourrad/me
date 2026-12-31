<script setup lang="ts">
import { fetchArticleList, resolveArticleApi } from '~/composables/useArticle'
import Lenis from 'lenis'
import { EASING, LENIS, jumpDuration } from '~/utils/motion'

/**
 * Page d'accueil = la carte de visite one-page.
 * - Lenis pilote le scroll fluide et alimente `progress` (0..1)
 * - <ExperienceCanvas> monte le moteur WebGL (client-only) et lit `progress`
 * - Les sections sont du VRAI DOM (SEO) superposé au canvas ; chaque section
 *   lourde (Méthode, Projets) porte son JS dans son composant.
 *
 * Contenu : useHomeContent (CMS Laravel/Filament, repli embarqué).
 */

// Lancées avant d'attendre l'accueil : en panne, les délais ne s'additionnent pas.
const api = resolveArticleApi()
const lists = Promise.all([
  useServices('home-services', r => r.items.map(({ slug, name, need, protection }) => ({ slug, name, text: need, protected: !!protection?.length })), true),
  useCaseStudies('home-studies', r => r.items.map(({ slug, name, title }) => ({ slug, name, text: title })), true),
  // « Journal » au pied de page : seulement avec un article réel. Panne : pas de lien.
  useAsyncData('home-journal-link', async () => api !== null && fetchArticleList(api, 1500).then(l => l.length > 0, () => false),
    { getCachedData: cachedUnlessEmpty }),
])

const pageTitle = profile.seoTitle
// og:image doit être une URL absolue.
const origin = await useSiteOrigin()
useHead({
  title: pageTitle,
  // Données structurées schema.org : carte d'identité lisible par les moteurs.
  script: [{
    type: 'application/ld+json',
    innerHTML: JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': [
        { '@type': 'WebSite', name: 'ÉPURE', url: `${origin}/`, inLanguage: 'fr' },
        {
          '@type': 'ProfilePage',
          url: `${origin}/`,
          mainEntity: {
            '@type': 'Person',
            name: profile.name,
            jobTitle: profile.role,
            email: `mailto:${profile.email}`,
            address: { '@type': 'PostalAddress', addressRegion: profile.location, addressCountry: 'FR' },
            url: `${origin}/`,
            sameAs: [profile.github, profile.linkedin].filter(Boolean),
          },
        },
      ],
    }),
  }],
})
useSeoMeta({
  description: profile.seoDescription,
  ogTitle: pageTitle,
  ogDescription: profile.seoDescription,
  ogType: 'profile',
  ogImage: `${origin}/og-image.png`,
  ogImageWidth: 1200,
  ogImageHeight: 630,
  twitterCard: 'summary_large_image',
})

// Affichage des HUD de diagnostic réservé à `?debug` dans l'URL
const debug = useDebugFlag()

// Thème clair / sombre (état partagé, persistant — voir useTheme)
const { theme, toggle: toggleTheme } = useTheme()

// Progression de scroll brute (0..1) : barre de progression et HUD.
const progress = useScrollProgress()
// Progression « storyline » donnée au moteur : calée sur les sections (voir
// storyline.ts) pour que chaque forme se pose sur la section prévue.
const storyP = ref(0)
// Haut de chaque section (px de scroll), mesuré au montage et au redimensionnement.
let sectionTops: number[] = []
const sectionS = ref(0)
// Réseau neuronal : ordinateur seulement (grille seule sur mobile et tactile).
const links = ref(0)
provide('sectionS', sectionS)
// Opacité de la scène : 1, puis 0,25 une fois le pied de page révélé.
const glDim = ref(1)
// Composition (desktop) : la forme se décale du côté opposé au texte.
const SHIFT: Record<string, number> = { hero: 0.18, about: -0.18, methode: -0.22 }
const wide = ref(false)
const shift = computed(() => (wide.value ? SHIFT[active.value] ?? 0 : 0))
// Hauteur du footer (révélation) : sert de marge basse au bloc .content ET on la
// retranche du scroll utile pour que progress atteigne 1 à la fin de la dernière
// section (pas pendant la révélation du footer).
const footerH = ref(0)
// Passe à true quand le footer commence à se dévoiler → lance l'animation du wordmark.
const footerRevealed = ref(false)

// Sections dans l'ordre de la page : scroll-spy (`active` = celle qui traverse le centre de l'écran), clavier, rail, storyline.
const sections = [
  { id: 'hero', label: 'Accueil' },
  { id: 'about', label: 'À propos' },
  { id: 'projets', label: 'Réalisations' },
  { id: 'methode', label: 'Méthode' },
  { id: 'ia', label: 'IA' },
  { id: 'stack', label: 'Stack' },
]
const { place, restore } = useHomeOrigin([...sections.map(s => s.id), 'faq'])
// Menu : sans la Stack (détail technique, D5) ; Services et Contact mènent à d'autres pages.
const menu = sections.filter(l => l.id !== 'stack')
const active = ref('hero')
// Menu mobile plein écran (A6)
const menuOpen = ref(false)
// Menu effacé quand le pied de page (qui a sa propre navigation) occupe l'écran.
const navHidden = ref(false)
const sheetEl = ref<HTMLElement | null>(null)
const toggleEl = ref<HTMLButtonElement | null>(null)
// Menu ouvert : seuls le burger et le volet restent atteignables, la page ne défile pas.
watch(menuOpen, (open) => {
  const sheet = sheetEl.value
  if (!sheet) return
  for (let node: HTMLElement = sheet; node.parentElement && node !== document.body; node = node.parentElement)
    for (const el of node.parentElement.children as HTMLCollectionOf<HTMLElement>)
      if (el !== node && el !== toggleEl.value) el.inert = open
  document.documentElement.style.overflow = open ? 'hidden' : ''
  if (open) {
    lenis?.stop()
  } else {
    lenis?.start()
    if (sheet.contains(document.activeElement)) toggleEl.value?.focus()
  }
}, { flush: 'sync' })
// Après le rendu : le volet n'est plus `inert`, ses liens peuvent prendre le focus.
watch(menuOpen, (open) => { if (open) sheetEl.value?.querySelector('a')?.focus() }, { flush: 'post' })
// Défilement figé tant qu'une fenêtre modale est ouverte.
const modalOpen = () => !!document.querySelector('dialog[open]')
provide('syncLock', () => {
  const open = modalOpen()
  document.documentElement.style.overflow = open ? 'hidden' : ''
  if (open) lenis?.stop()
  else lenis?.start()
})
function navClick(e: MouseEvent, id: string) {
  menuOpen.value = false // avant le saut : Lenis arrêté ignorerait scrollTo
  scrollToSection(e, `#${id}`)
}

// Contenu éditorial (titres, cartes, étapes…) : CMS si actif, sinon embarqué
// (shared/home-content.json). La structure (ids, kickers, ordre) reste ici.
const { data: home } = await useHomeContent()
const c = computed(() => home.value.content)
const [{ data: services }, { data: studies }, { data: journal }] = await lists

let lenis: Lenis | null = null
let lenisRaf = 0
onMounted(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  let fullMax = 0 // mis en cache par measure() : pas de lecture de mise en page au scroll
  const onProgress = (y: number) => {
    const max = fullMax - footerH.value
    progress.value = max > 0 ? Math.min(1, y / max) : 0
    sectionS.value = sectionProgress(y, sectionTops)
    storyP.value = storyProgress(sectionS.value)
    links.value = mqPinned.matches && matchMedia('(pointer: fine)').matches ? linksAmount(sectionS.value) : 0
    const revealed = footerH.value > 0 ? Math.min(1, Math.max(0, (y - fullMax + footerH.value) / footerH.value)) : 0
    navHidden.value = revealed > 0.4 && !menuOpen.value
    glDim.value = 1 - 0.75 * (reduce ? Math.round(revealed) : revealed)
    if (footerH.value > 0 && y > fullMax - footerH.value * 0.8) footerRevealed.value = true
  }
  const mqWide = matchMedia('(min-width: 1024px)')
  const mqPinned = matchMedia('(min-width: 861px)') // Méthode épinglée (MethodSection)
  const onWide = () => { wide.value = mqWide.matches }
  onWide()
  mqWide.addEventListener('change', onWide)
  onBeforeUnmount(() => mqWide.removeEventListener('change', onWide))

  if (!reduce) {
    lenis = new Lenis({ ...LENIS, smoothWheel: true })
    // Temps cumulé borné : au retour d'un onglet masqué, un saut reprend sans sauter.
    let time = 0, last = 0
    const raf = (t: number) => {
      time += last ? Math.min(50, t - last) : 0
      last = t
      lenis?.raf(time)
      lenisRaf = requestAnimationFrame(raf)
    }
    lenisRaf = requestAnimationFrame(raf)
    lenis.on('scroll', () => onProgress(lenis!.scroll))
  } else {
    const onScroll = () => onProgress(scrollY)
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
      // Plus haut que l'écran : fixé, son haut serait inatteignable. Il passe en sticky,
      // épinglé haut en haut le temps de la révélation, puis défile (--ftr-bottom < 0).
      const overflow = footerH.value - document.documentElement.clientHeight
      ftrEl.classList.toggle('flow', overflow > 0)
      contentEl.classList.toggle('flow', overflow > 0)
      ftrEl.style.setProperty('--ftr-bottom', `${-overflow}px`)
      ftrEl.classList.add('measured')
      contentEl.style.setProperty('--footer-h', `${footerH.value}px`)
      fullMax = document.body.scrollHeight - innerHeight
      const max = fullMax - footerH.value
      sectionTops = sections.map(l => {
        const el = document.getElementById(l.id)
        return el ? Math.min(max, Math.max(0, el.getBoundingClientRect().top + scrollY)) : max
      })
      place()
      onProgress(scrollY)
    }
    measure()
    restore()
    // Footer ET contenu : la hauteur des sections bouge (responsive, polices).
    const ro = new ResizeObserver(measure)
    ro.observe(ftrEl)
    ro.observe(contentEl)
    // La hauteur d'écran seule peut changer sans que ces deux blocs bougent.
    window.addEventListener('resize', measure)
    onBeforeUnmount(() => { ro.disconnect(); window.removeEventListener('resize', measure) })
  }

  // Le navigateur a rejoint l'ancre de l'URL avant la marge du pied de page et l'allongement des sections.
  if (location.hash) requestAnimationFrame(() => document.getElementById(location.hash.slice(1))?.scrollIntoView())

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
    // La FAQ, hors menu, prolonge la dernière section.
    (es) => es.forEach(e => { if (e.isIntersecting) active.value = e.target.id === 'faq' ? 'stack' : e.target.id }),
    { rootMargin: '-50% 0px -50% 0px', threshold: 0 },
  )
  for (const id of [...sections.map(l => l.id), 'faq']) { const el = document.getElementById(id); if (el) spy.observe(el) }
  onBeforeUnmount(() => spy.disconnect())

  // Navigation clavier : ↑/k = section précédente, ↓/j = suivante, Échap = haut.
  // Ignorée si un champ a le focus ou si une touche de modification est enfoncée.
  // L'utilisateur reprend la main : la cible en attente n'a plus cours.
  const release = () => { pending = null }
  window.addEventListener('wheel', release, { passive: true })
  window.addEventListener('touchstart', release, { passive: true })
  onBeforeUnmount(() => {
    window.removeEventListener('wheel', release)
    window.removeEventListener('touchstart', release)
  })

  // Passage en large avec le menu ouvert : le volet disparaît, on libère la page.
  const narrow = matchMedia('(max-width: 760px)')
  const onNarrow = () => { if (!narrow.matches) menuOpen.value = false }
  narrow.addEventListener('change', onNarrow)
  onBeforeUnmount(() => { narrow.removeEventListener('change', onNarrow); menuOpen.value = false })

  const onKey = (e: KeyboardEvent) => {
    if (modalOpen()) return
    if (menuOpen.value) { if (e.key === 'Escape') menuOpen.value = false; return }
    // Défilement natif pendant un saut : Lenis réécrirait la position, on l'arrête.
    if (lenis && ['PageUp', 'PageDown', 'Home', 'End', ' '].includes(e.key)) {
      release(); lenis.stop(); lenis.start()
      return
    }
    if (e.metaKey || e.ctrlKey || e.altKey) return
    const tag = (e.target as HTMLElement | null)?.tagName ?? ''
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(tag)) return
    const here = pending ?? Math.max(0, sections.findIndex(l => l.id === active.value))
    // La FAQ suit la dernière section du menu : une fois dedans, ↓ défile normalement et ↑ revient à la Stack.
    const inFaq = (document.getElementById('faq')?.getBoundingClientRect().top ?? Infinity) < innerHeight / 2
    if (e.key === 'ArrowDown' || e.key === 'j') {
      if (inFaq) return
      e.preventDefault(); goToIndex(here + 1)
    }
    else if (e.key === 'ArrowUp' || e.key === 'k') { e.preventDefault(); goToIndex(inFaq ? here : here - 1) }
    else if (e.key === 'Escape') { e.preventDefault(); goToIndex(0) }
  }
  window.addEventListener('keydown', onKey)
  onBeforeUnmount(() => window.removeEventListener('keydown', onKey))

})

// Arrête aussi la boucle raf : sinon elle continue sur une instance détruite.
onBeforeUnmount(() => { cancelAnimationFrame(lenisRaf); lenis?.destroy(); lenis = null })

/**
 * Navigation fluide au clic sur le menu.
 * On intercepte l'ancre pour passer par Lenis : le scroll s'anime en douceur,
 * ce qui fait glisser le CameraRig et morpher le nuage de particules — l'effet
 * de parallax naît de cette progression continue plutôt que d'un saut natif.
 * En `prefers-reduced-motion` (pas d'instance Lenis), on laisse l'ancre native.
 */
// Section visée par un saut en cours : les appuis successifs se cumulent.
let pending: number | null = null

/** Saut animé, durée selon la distance ; même chemin au clic et au clavier. */
function jumpTo(y: number) {
  // Lenis ne relit la hauteur qu'après 250 ms : sa butée arrêterait le saut avant une section qui vient de s'allonger.
  lenis!.resize()
  lenis!.scrollTo(y, {
    duration: jumpDuration(y - scrollY, innerHeight),
    easing: EASING.inOut,
    onComplete: () => { pending = null },
  })
}

const topOf = (id: string) => {
  const el = document.getElementById(id)
  return el ? el.getBoundingClientRect().top + scrollY : null
}

function scrollToSection(e: MouseEvent, target: string) {
  // Sans Lenis (mouvement réduit), l'ancre native suffit.
  if (!lenis) return
  e.preventDefault()
  const y = topOf(target.slice(1))
  pending = null
  if (y != null) jumpTo(y)
}

/**
 * Saut vers une section par son index dans `sections`.
 * Utilise Lenis (scroll animé) si disponible, sinon `scrollIntoView` natif
 * (chemin prefers-reduced-motion). Sert à la navigation clavier.
 */
function goToIndex(i: number) {
  const idx = Math.max(0, Math.min(sections.length - 1, i))
  const id = sections[idx].id
  const y = topOf(id)
  if (y == null) return
  pending = idx
  if (lenis) jumpTo(y)
  else { window.scrollTo({ top: y }); requestAnimationFrame(() => requestAnimationFrame(() => { pending = null })) }
}

// Partagé avec les composants enfants (footer) pour un scroll fluide cohérent.
// Fallback natif conservé si Lenis absent (prefers-reduced-motion).
provide('smoothScroll', scrollToSection)
// Saut vers une position : passe par Lenis, sinon un saut du menu encore en cours l'emporterait.
provide('jumpToY', (y: number) => {
  pending = null
  if (lenis) jumpTo(y)
  else window.scrollTo({ top: y })
})
</script>

<template>
  <div>
    <a class="skip mono" href="#hero" @click="scrollToSection($event, '#hero')">Aller au contenu</a>
    <div class="content">
    <!-- Le canvas WebGL vit DANS .content : au-dessus de son fond opaque, sous
         les sections transparentes → les particules sont visibles à travers les
         sections (le curseur et le grain, eux, sont dans le layout). -->
    <!-- Calque rendu au SSR : il réserve les 100vh que <main> reprend (CLS). -->
    <div class="gl-layer" :data-story="storyP.toFixed(3)" :style="{ '--gl-dim': glDim }">
      <ClientOnly>
        <ExperienceCanvas :progress="storyP" :shift="shift" :links="links" />
      </ClientOnly>
    </div>

    <!-- Voile de fondu en haut : le contenu qui défile s'efface (fondu vers le
         fond) avant de passer derrière le header → plus de chevauchement, nav et
         contenu restent lisibles. Sous la nav (z41), au-dessus des sections (z10). -->
    <div class="top-fade" aria-hidden="true" />

    <!-- Barre de progression de scroll : largeur = progress (0..1) -->
    <div class="scroll-bar" aria-hidden="true"><span :style="{ transform: `scaleX(${progress})` }" /></div>

    <nav class="nav mono" :class="{ gone: navHidden }" :inert="navHidden">
      <template v-for="l in menu" :key="l.id">
        <a
          :href="`#${l.id}`" :class="{ active: active === l.id }"
          data-cursor="Aller" @click="scrollToSection($event, `#${l.id}`)"
        >{{ l.label }}</a>
        <NuxtLink v-if="l.id === 'about'" to="/services" data-cursor="Voir">Services</NuxtLink>
      </template>
      <NuxtLink to="/contact" data-cursor="Écrire">Contact</NuxtLink>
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
      ref="toggleEl" class="nav-toggle" :class="{ open: menuOpen, gone: navHidden }" :inert="navHidden" type="button"
      :aria-expanded="menuOpen" aria-label="Menu" @click="menuOpen = !menuOpen"
    ><span /><span /></button>
    <nav ref="sheetEl" class="nav-sheet mono" :class="{ open: menuOpen }" :inert="!menuOpen" aria-label="Navigation mobile">
      <template v-for="l in menu" :key="`m-${l.id}`">
        <a :href="`#${l.id}`" :class="{ active: active === l.id }" @click="navClick($event, l.id)">{{ l.label }}</a>
        <NuxtLink v-if="l.id === 'about'" to="/services" @click="menuOpen = false">Services</NuxtLink>
      </template>
      <NuxtLink to="/contact" @click="menuOpen = false">Contact</NuxtLink>
    </nav>

    <!-- Rail latéral : toutes les sections, Stack comprise (aria-hidden), points carrés
         synchronisés au scroll-spy, clic = scroll fluide. Masqué en mobile. -->
    <aside class="rail" :class="{ gone: navHidden }" :inert="navHidden" aria-hidden="true">
      <a
        v-for="l in sections" :key="`rail-${l.id}`"
        :href="`#${l.id}`" :class="{ active: active === l.id }" :data-label="l.label"
        tabindex="-1" data-cursor="Aller" @click="scrollToSection($event, `#${l.id}`)"
      ><span class="rail-dot" /></a>
    </aside>

    <!-- HUD debug : progression de scroll (visible seulement avec ?debug) -->
    <div v-if="debug" class="hud-scroll mono" aria-hidden="true">{{ Math.round(progress * 100) }}%</div>

    <main>
      <SectionBlock
        id="hero" heading="h1" kicker="§00 · ACCUEIL"
        :title="`${profile.name}.`"
        :tagline="c.hero.tagline" :lead="c.hero.lead"
      >
        <div class="hero-actions">
          <NuxtLink class="cta" to="/contact" data-cursor="Écrire">
            Parlons de votre projet
            <svg class="parrow lg" viewBox="0 0 12 12" aria-hidden="true">
              <path d="M2 6h5M5 3h3v3M5 9h3V6" shape-rendering="crispEdges" />
            </svg>
          </NuxtLink>
          <NuxtLink class="link-2 mono" to="/services" data-cursor="Voir">Découvrir mes services</NuxtLink>
          <a v-if="profile.cv" class="link-2 mono" :href="profile.cv" download data-cursor="Télécharger">Mon CV ↓</a>
          <QuickView :content="c" />
        </div>
        <p class="hero-mark mono">{{ c.hero.mark }}</p>
      </SectionBlock>

      <SectionBlock
        id="about" align="r" :reveal-at="0.85" kicker="§01 · À PROPOS"
        :title="c.about.title" :lead="c.about.lead"
      >
        <SkillGrid v-if="c.about.skills" :items="c.about.skills" />
        <LinkList v-if="services?.length" class="services" title="Ce que je peux faire pour vous" base="/services" :items="services" />
        <NuxtLink class="link-2 about-link mono" to="/parcours" data-cursor="Voir">Voir mon parcours →</NuxtLink>
      </SectionBlock>

      <SectionBlock
        id="projets" align="c" :reveal-at="1.9" kicker="§02 · RÉALISATIONS"
        :title="c.projets.title" :lead="c.projets.lead"
      >
        <ProjectCards :items="c.projets.items" :studies="studies?.map(s => s.slug) ?? []" />
        <LinkList v-if="studies?.length" class="studies" title="Études de cas" base="/projets" :items="studies" />
      </SectionBlock>

      <MethodSection id="methode" kicker="§03 · MÉTHODE" :title="c.methode.title" :steps="c.methode.steps" />

      <SectionBlock
        id="ia" pin :reveal-at="3.8" kicker="§04 · IA"
        :title="c.ia.title" :lead="c.ia.lead"
      >
        <AiOrchestra :nodes="c.ia.nodes" />
      </SectionBlock>

      <!-- Stack épinglée un temps avant la révélation du footer -->
      <div class="hold">
        <SectionBlock id="stack" align="c" invert :reveal-at="4.9" cursor-color="#6C4BFF" kicker="§05 · STACK" :title="c.stack.title">
          <StackList :items="c.stack.items" />
          <NuxtLink
            v-if="services?.some(s => s.slug === 'infrastructure-hebergement' && s.protected)" class="link-2 mono stack-link" data-cursor="Voir"
            to="/services/infrastructure-hebergement#protection"
          >Protéger votre site et vos données →</NuxtLink>
        </SectionBlock>
      </div>

      <FaqSection v-if="c.faq" :faq="c.faq" />
      <div class="to-contact">
        <span class="guide" aria-hidden="true" />
        <a class="link-2 mono" href="#contact" data-cursor="Écrire" @click="scrollToSection($event, '#contact')">Me contacter ↓</a>
      </div>

      <!-- Journal retiré pour l'instant (composant JournalPreview conservé). -->
    </main>
    <!-- Ancre « contact » : là où le haut du footer est révélé (bas de page, sauf footer plus haut que l'écran) -->
    <span id="contact" class="contact-anchor" aria-hidden="true" />
    </div>

    <SiteFooter
      :revealed="footerRevealed" :nav="menu"
      :ask="c.footer" :source="home.source" :journal="journal"
    />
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
/* Footer sticky (dans le flux) : il occupe déjà sa place, pas de marge de révélation. */
.content.flow { margin-bottom: 0; }
/* Calque de fond « sticky » : reste collé au viewport pendant le scroll (comme
   un fixed), mais contraint par .content → il se libère en fin de page pour
   dévoiler le footer. Sticky ici et pas sur le canvas, borné sinon par ce parent. */
.gl-layer { position: sticky; top: 0; height: 100vh; z-index: 0; opacity: calc(var(--gl-base, 1) * var(--gl-dim, 1)); }
/* Mobile : la forme passe derrière le texte, atténuée. */
@media (max-width: 760px) { .gl-layer { --gl-base: .65; } }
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
  display: flex; gap: clamp(14px, 2.4vw, var(--f5)); white-space: nowrap; font-size: 12px; letter-spacing: .1em; text-transform: uppercase; color: var(--ink-dim);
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
    padding: 0 7px; background: color-mix(in srgb, var(--bg) 50%, transparent); border: 1px solid var(--line); cursor: pointer;
  }
  .nav-toggle span { display: block; height: 1.5px; width: 100%; background: var(--ink); transition: transform .3s, opacity .3s; }
  .nav-toggle.open span:first-child { transform: translateY(3.25px) rotate(45deg); }
  .nav-toggle.open span:last-child { transform: translateY(-3.25px) rotate(-45deg); }
  .nav-sheet {
    display: flex; flex-direction: column; justify-content: center; gap: var(--f5);
    position: fixed; inset: 0; z-index: 55; padding: var(--pad-x);
    background: color-mix(in srgb, var(--bg) 92%, transparent); backdrop-filter: blur(14px);
    opacity: 0; pointer-events: none; transform: translateY(-8px);
    transition: opacity var(--dur-normal) var(--ease-out), transform var(--dur-normal) var(--ease-out);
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

.parrow { width: 12px; height: 12px; flex: none; }
.parrow path { fill: none; stroke: var(--prime); stroke-width: 1.4; }
/* Actions du hero : rangée alignée sur le texte (le flex colonne de .sec
   centrerait sinon le CTA via ses marges auto). */
.hero-actions { display: flex; flex-wrap: wrap; align-items: center; gap: var(--f4) var(--f5); margin-top: var(--f6); }
.hero-mark { margin-top: var(--f5); font-size: 12px; letter-spacing: .08em; line-height: 1.8; color: var(--muted); width: fit-content; background: color-mix(in srgb, var(--bg) 78%, transparent); box-shadow: 0 0 16px 8px color-mix(in srgb, var(--bg) 78%, transparent); }
.about-link, .stack-link { margin-top: var(--f5); }
/* Posé sur le panneau, pas sur la scène : ni voile, ni gris de page. */
.stack-link { display: inline-block; background: none; box-shadow: none; }
.parrow.lg { width: 14px; height: 14px; } .parrow.lg path { stroke: #060810; }

/* Section IA : épinglée (SectionBlock `pin`), titre et espacements indexés sur la hauteur. */
#ia :deep(.kicker) { margin-bottom: clamp(8px, 1.6vh, 21px); }
#ia :deep(.title), #stack :deep(.title) { font-size: clamp(26px, min(4.6vw, 6.4vh), 56px); max-width: 28ch; }
#ia :deep(.lead) { margin-top: clamp(8px, 1.4vh, 21px); }
/* Écran bas : l’intro cède sa place à la scène. */
@media (min-width: 861px) and (max-height: 860px) { #ia :deep(.lead) { display: none; } }
/* Dernière section : hauteur supplémentaire + contenu sticky → la Stack reste
   affichée pendant ~60vh de scroll avant que le footer ne se dévoile. */
/* Épinglée seulement si les cartes tiennent dans l'écran ; ailleurs, défilement ordinaire. */
@media (min-width: 1300px) and (min-height: 900px) {
  .hold { padding-bottom: 60vh; padding-bottom: 60svh; }
  .hold > .sec { position: sticky; top: 0; }
}
.nav.gone, .nav-toggle.gone, .rail.gone { opacity: 0; visibility: hidden; transition: opacity var(--dur-normal), visibility var(--dur-normal); }

/* Filet qui conduit au contact. */
.to-contact { position: relative; z-index: 10; display: flex; flex-direction: column; align-items: center; gap: var(--f4); padding-bottom: var(--f5); }
.guide {
  width: 1px; height: 26vh; transform-origin: top;
  background: linear-gradient(180deg, transparent, var(--prime), var(--iris-soft));
  box-shadow: 0 0 14px var(--prime);
}
/* Amélioration progressive : sans `animation-timeline`, le filet est fixe et le panneau reste en place. */
@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    .guide { animation: guide-grow linear both; animation-timeline: view(); animation-range: entry 0% cover 55%; }
    #stack :deep(.sec-inner) { animation: retreat linear both; animation-timeline: view(); animation-range: exit 40% exit 90%; }
  }
}
@keyframes guide-grow { from { transform: scaleY(0); } }
@keyframes retreat { to { transform: scale(.94); opacity: .3; } }

/* Ancre de contact : posée au tout bas du scroll (marge = hauteur du footer). */
.contact-anchor { position: absolute; bottom: calc(-1 * var(--footer-h, 0px)); left: 0; width: 1px; height: 1px; }
/* Footer plus haut que l'écran : viser sa fin ferait sortir nom et e-mail par le haut. */
.content.flow .contact-anchor { bottom: 0; }
</style>
