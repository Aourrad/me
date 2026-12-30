<script setup lang="ts">
/**
 * Pied de page du one-page (identité et contact : voir utils/profile.ts).
 * 100 % DOM statique (SSR / SEO) — aucune dépendance qui touche `window`,
 * donc pas de <ClientOnly> nécessaire. Reprend la grammaire visuelle du site :
 * kicker mono, hairlines --line, soulignés animés, zéro border-radius
 * (le point de statut est un carré, pas un disque), typo Space Grotesk / Geist Mono.
 *
 * Les listes de liens sont en dur pour le prototype (comme index.vue) ;
 * elles seront mappables 1:1 sur un bloc CMS « footer ».
 */
const year = new Date().getFullYear()

// `revealed` passe à true quand le footer commence à se dévoiler (piloté par la
// page selon le scroll) → déclenche l'animation d'entrée du wordmark UNE fois.
// `nav` : sections de la page (mêmes ids que le menu), fournies par la page.
const props = defineProps<{
  revealed?: boolean
  nav: { id: string, label: string }[]
  // Colophon (contenu CMS) et provenance du contenu affiché (voir useHomeContent).
  colophon: { title: string, body: string }
  source: 'cms' | 'fallback' | 'static'
  reason?: string
}>()
const shown = ref(false)
watch(() => props.revealed, (v) => { if (v) shown.value = true })

// Wordmark éclaté en lettres pour l'animation en cascade (chaque lettre porte
// son index --i : décalage du dégradé continu + délai d'animation).
const letters = [...profile.monogram]

const debug = useDebugFlag()
const sourceLabel = computed(() => props.source === 'cms' ? 'Contenu servi par Laravel + Filament' : 'Contenu embarqué')

// Scroll fluide fourni par la page (Lenis). Optionnel : si absent (SSR ou
// prefers-reduced-motion), le clic retombe sur l'ancre native.
const smoothScroll = inject<(e: MouseEvent, target: string) => void>('smoothScroll')

// Réseaux : seulement ceux renseignés dans le profil (aucun lien factice).
const social = [
  { href: profile.linkedin, label: 'LinkedIn', cur: 'Suivre' },
  { href: profile.github, label: 'GitHub', cur: 'Voir' },
].filter(s => s.href)
</script>

<template>
  <footer class="ftr">
    <div class="ftr-glow" aria-hidden="true" />

    <div class="ftr-top">
      <div class="ftr-brand">
        <div class="kicker mono">§06 · CONTACT</div>
        <h2 class="ftr-word" :class="{ in: shown }" :style="`--n:${letters.length}`" :aria-label="profile.name">
          <span
            v-for="(ch, i) in letters" :key="i"
            class="ltr" :style="`--i:${i}`" aria-hidden="true"
          ><span class="g">{{ ch }}</span></span>
        </h2>
        <p class="ftr-tag">
          {{ profile.role }}. {{ profile.tagline }}
        </p>
        <a class="ftr-mail" :href="`mailto:${profile.email}`" data-cursor="Écrire">
          {{ profile.email }}
          <svg class="parrow" viewBox="0 0 12 12" aria-hidden="true">
            <path d="M2 6h5M5 3h3v3M5 9h3V6" shape-rendering="crispEdges" />
          </svg>
        </a>
        <p class="ftr-ask"><NuxtLink class="link-2 mono" to="/contact" data-cursor="Écrire">Parlons de votre projet</NuxtLink></p>
      </div>

      <nav class="ftr-cols" aria-label="Pied de page">
        <div class="ftr-col">
          <span class="col-h mono">Navigation</span>
          <ul>
            <li v-for="l in nav" :key="l.id">
              <a :href="`#${l.id}`" data-cursor="Aller" @click="smoothScroll?.($event, `#${l.id}`)">{{ l.label }}</a>
            </li>
          </ul>
        </div>
        <div class="ftr-col">
          <span class="col-h mono">Réseau</span>
          <ul>
            <li v-for="s in social" :key="s.label">
              <a :href="s.href" :data-cursor="s.cur" target="_blank" rel="noopener me">{{ s.label }}</a>
            </li>
          </ul>
        </div>
      </nav>
    </div>

    <!-- Colophon : texte interpolé (jamais v-html), source exacte dans data-source -->
    <section class="ftr-colo" :data-source="source" aria-labelledby="ftr-colo-h">
      <h3 id="ftr-colo-h" class="col-h mono">{{ colophon.title }}</h3>
      <p class="ftr-colo-body">{{ colophon.body }}</p>
      <p class="ftr-colo-meta mono">
        <span>{{ sourceLabel }}</span>
        <span v-if="debug && reason" class="ftr-colo-reason">· {{ reason }}</span>
        <a v-if="profile.repo" :href="profile.repo" target="_blank" rel="noopener" data-cursor="Voir">Code source ↗</a>
      </p>
    </section>

    <div class="ftr-base mono">
      <span>© {{ year }} {{ profile.name }} · {{ profile.location }}</span>
      <NuxtLink to="/mentions-legales">Mentions légales</NuxtLink>
      <NuxtLink to="/confidentialite">Confidentialité</NuxtLink>
      <span class="ftr-coord">48.8566°N · 2.3522°E</span>
    </div>
  </footer>
</template>

<style scoped>
.ftr {
  /* Épinglé en bas du viewport, DERRIÈRE le bloc de contenu (.content, z-index 1).
     Le contenu opaque le masque pendant le scroll ; il se dévoile quand la
     dernière section glisse vers le haut en fin de page. */
  position: fixed;
  bottom: 0; left: 0; right: 0;
  z-index: 0;
  min-height: 100vh; min-height: 100svh;
  display: flex; flex-direction: column;
  padding: var(--f6) var(--gutter) var(--f5);
  border-top: 1px solid var(--line);
  background: var(--bg);
  overflow: hidden;
  /* Passage fixed → sticky (.flow) à l'hydratation, caché derrière .content :
     sans confinement, Chrome compte le halo comme un décalage (CLS ~1 en mobile). */
  contain: paint;
}
/* Plus haut que l'écran (classe et --ftr-bottom posés par la page). */
.ftr.flow { position: sticky; bottom: var(--ftr-bottom); }
/* Fixe ou sticky, on ne le sait qu'après mesure : non peint d'ici là, sinon le saut compte en CLS. */
/* Masqué le temps de la mesure ; réapparaît seul après 4 s si le script ne démarre jamais. */
@keyframes ftr-show { to { visibility: visible; } }
@media (scripting: enabled) { .ftr:not(.measured) { visibility: hidden; animation: ftr-show 0s 4s forwards !important; animation-delay: 4s !important; } }
/* Amorce d'accent sur le filet supérieur (comme le tiret des kickers) */
.ftr::before {
  content: "";
  position: absolute; top: -1px; left: var(--gutter);
  width: 89px; height: 1px; background: var(--prime);
}
.ftr-glow {
  position: absolute; inset: 0; pointer-events: none; z-index: -1;
  background: radial-gradient(60% 80% at 12% 0%, rgba(0, 229, 199, .10), transparent 60%),
    radial-gradient(50% 70% at 88% 20%, rgba(108, 75, 255, .10), transparent 60%);
}

.ftr-top {
  flex: 1;
  display: grid; grid-template-columns: 1.4fr 1fr; gap: var(--f6);
  align-items: center;
}

/* --- Bloc marque --- */
.kicker {
  display: inline-flex; align-items: center; gap: 14px; font-size: 12px;
  letter-spacing: .32em; text-transform: uppercase; color: var(--iris-soft);
  margin-bottom: var(--f4);
}
.kicker::before { content: ""; width: 34px; height: 1px; background: var(--prime-2); }
/* ============================================================
   Wordmark (monogramme du profil) — animation « poussée » :
   - dégradé continu tranché par lettre (--i)
   - entrée en cascade : chaque lettre bascule en 3D à la révélation
   - immobile après son entrée
   - survol : écartement des lettres + éclat
   ============================================================ */
.ftr-word {
  display: flex; width: max-content; max-width: 100%;
  font-family: "Space Grotesk", sans-serif; font-weight: 600;
  font-size: clamp(64px, 13vw, 190px); line-height: .9; letter-spacing: -.045em;
  /* gap:0 explicite (et non `normal`) : sinon la transition gap↔.05em n'est pas
     interpolable (normal n'est pas une longueur) → le survol « sautait ». */
  gap: 0;
  transition: gap .5s cubic-bezier(.16, 1, .3, 1);
}
.ltr { display: inline-block; }
.ltr .g {
  display: inline-block;
  background: linear-gradient(100deg, var(--ink), var(--prime) 55%, var(--iris-soft));
  /* Un dégradé continu réparti sur les --n lettres (chacune en montre une tranche). */
  background-size: calc(var(--n, 5) * 100%) 100%;
  background-position-x: calc(var(--i) * 100% / max(1, var(--n, 5) - 1));
  -webkit-background-clip: text; background-clip: text;
  -webkit-text-fill-color: transparent; color: transparent;
  /* état avant révélation : lettre couchée en profondeur, floue, invisible */
  opacity: 0; filter: blur(12px);
  transform: perspective(700px) rotateX(-60deg) translateY(.6em) scale(.82);
  transform-origin: 50% 100%;
}
.ftr-word.in .ltr .g {
  animation: ltrIn 1s cubic-bezier(.16, 1, .3, 1) forwards;
  animation-delay: calc(var(--i) * 95ms);
}
@keyframes ltrIn { to { opacity: 1; filter: blur(0); transform: none; } }
.ftr-word:hover { gap: .05em; }
.ftr-word:hover .ltr .g { filter: brightness(1.18) saturate(1.15); }
.ftr-tag {
  margin-top: var(--f4); max-width: 42ch;
  font-size: clamp(15px, 1.3vw, 18px); line-height: 1.618; color: var(--muted);
}
.ftr-mail {
  display: inline-flex; align-items: center; gap: 10px; margin-top: var(--f5);
  font-family: "Space Grotesk", sans-serif; font-size: clamp(18px, 2vw, 26px);
  font-weight: 500; letter-spacing: -.01em; color: var(--ink);
  text-decoration: none; position: relative; padding-bottom: 6px;
}
.ftr-mail::after {
  content: ""; position: absolute; left: 0; bottom: 0; height: 1px; width: 100%;
  background: var(--prime); transform: scaleX(0); transform-origin: left;
  transition: transform .4s cubic-bezier(.16, 1, .3, 1);
}
.ftr-mail:hover::after { transform: scaleX(1); }
.ftr-mail:hover .parrow { transform: translate(3px, -3px); }
.ftr-ask { margin-top: var(--f4); }
.parrow { width: 12px; height: 12px; flex: none; transition: transform .3s cubic-bezier(.16, 1, .3, 1); }
.parrow path { fill: none; stroke: var(--prime); stroke-width: 1.4; }

/* --- Colonnes de liens --- */
.ftr-cols { display: grid; grid-template-columns: 1fr 1fr; gap: var(--f5); }
.col-h {
  display: block; font-size: 11px; letter-spacing: .24em; text-transform: uppercase;
  color: var(--ink-dim); margin-bottom: var(--f4); padding-bottom: 10px;
  border-bottom: 1px solid var(--line);
}
.ftr-col ul { list-style: none; display: flex; flex-direction: column; gap: 14px; }
.ftr-col a {
  position: relative; text-decoration: none; color: var(--muted); font-size: 15px;
  transition: color .3s; padding-bottom: 3px;
}
.ftr-col a::after {
  content: ""; position: absolute; left: 0; bottom: 0; height: 1px; width: 0;
  background: var(--prime); transition: width .4s cubic-bezier(.16, 1, .3, 1);
}
.ftr-col a:hover { color: var(--ink); }
.ftr-col a:hover::after { width: 100%; }

/* --- Colophon --- */
.ftr-colo { margin-top: var(--f5); max-width: 72ch; }
.ftr-colo-body { color: var(--muted); font-size: 15px; line-height: 1.6; }
.ftr-colo-meta {
  display: flex; flex-wrap: wrap; gap: 8px var(--f4); margin-top: var(--f4);
  font-size: 11px; letter-spacing: .16em; text-transform: uppercase; color: var(--ink-dim);
}
.ftr-colo-meta a { color: var(--muted); text-decoration: none; border-bottom: 1px solid var(--line); }
.ftr-colo-meta a:hover, .ftr-colo-meta a:focus-visible { color: var(--ink); border-color: var(--prime); }

/* --- Ligne de bas de page --- */
.ftr-base {
  display: flex; flex-wrap: wrap; align-items: center; gap: 14px var(--f5);
  margin-top: var(--f5); padding-top: var(--f4); border-top: 1px solid var(--line);
  font-size: 11px; letter-spacing: .16em; text-transform: uppercase; color: var(--ink-dim);
}
.ftr-base a { color: var(--muted); text-decoration: none; }
.ftr-base a:hover, .ftr-base a:focus-visible { color: var(--ink); }
.ftr-coord { margin-left: auto; color: var(--ink-dim); }

@media (max-width: 860px) {
  .ftr-top { grid-template-columns: 1fr; gap: var(--f5); }
}
@media (max-width: 520px) {
  .ftr-cols { grid-template-columns: 1fr 1fr; }
  .ftr-coord { margin-left: 0; width: 100%; }
}
/* Sans JS : pas de marge de révélation (--footer-h) → footer dans le flux,
   wordmark statique. */
@media (scripting: none) {
  .ftr { position: relative; }
  .ltr .g { opacity: 1; filter: none; transform: none; }
}
@media (prefers-reduced-motion: reduce) {
  .ftr-mail::after, .ftr-col a::after, .parrow { transition: none; }
  /* Wordmark statique et lisible, sans dépendre de la classe .in */
  .ftr-word, .ftr-word.in, .ltr, .ftr-word.in .ltr { animation: none; }
  .ltr .g, .ftr-word.in .ltr .g {
    animation: none; opacity: 1; filter: none; transform: none;
  }
}
</style>
