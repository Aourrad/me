/**
 * Contenu d'un article (page de lecture).
 *
 * Un article est une liste ordonnée de blocs
 * typés que le frontend mappe sur des composants (BlockRenderer). En production
 * ils viennent de l'API Laravel. Sans API, un contenu de démonstration, en développement seulement.
 *
 * Types de blocs supportés : heading · paragraph · quote · list · image ·
 * gallery · schema · prototype.
 */

export type Tone = 'prime' | 'iris' | 'blue' | 'amber'

export interface MediaItem {
  /** Teinte de l'aurora du placeholder (à défaut d'une vraie image `src`). */
  tone?: Tone
  /** Source réelle (CMS) ; si absente, un placeholder on-brand est rendu. */
  src?: string
  label?: string
  caption?: string
  ratio?: string
}

export type ArticleBlock =
  | { type: 'heading'; text: string; level?: 2 | 3 }
  | { type: 'paragraph'; html: string }
  | { type: 'quote'; text: string; cite?: string }
  | { type: 'list'; items: string[] }
  | ({ type: 'image' } & MediaItem)
  | { type: 'gallery'; items: MediaItem[]; caption?: string }
  | { type: 'schema'; caption?: string }
  | { type: 'prototype'; url: string; title?: string; caption?: string }

export interface Article {
  slug: string
  kicker: string
  title: string
  excerpt: string
  date: string
  author: string
  readingTime: number
  cover: { tone: Tone; label?: string; src?: string }
  blocks: ArticleBlock[]
  category?: { key: string, label: string } | null
  /** Slug de prestation (ou `intelligence-artificielle`) et d'étude de cas. */
  service?: string | null
  study?: string | null
  locale?: string
  description?: string
}

const demo: Article = {
  slug: 'systeme-de-particules-webgl',
  category: { key: 'web-mobile', label: 'Web et mobile' },
  service: 'application-web',
  kicker: 'JOURNAL · INGÉNIERIE',
  title: 'Anatomie d’un système de particules WebGL',
  excerpt:
    'Comment un nuage de quelques milliers d’instances morphe au fil du scroll — du signal brut à une structure lisible, sans sacrifier le budget FPS.',
  date: '2026-07-18',
  author: 'Studio ÉPURE',
  readingTime: 7,
  cover: { tone: 'prime', label: 'COVER · SYS.PARTICLES' },
  blocks: [
    {
      type: 'paragraph',
      html: 'Un fond WebGL n’a d’intérêt que s’il <strong>sert le propos</strong>. Sur ÉPURE, le nuage de particules n’est pas décoratif : il matérialise l’idée directrice — <em>du signal à la structure</em> — en morphant d’un nuage désordonné vers des formes ordonnées au rythme du scroll.',
    },
    { type: 'heading', text: 'Le problème', level: 2 },
    {
      type: 'paragraph',
      html: 'Rendre plusieurs milliers de points animés à 60 fps, en SSR, sans casser l’accessibilité ni la lisibilité du texte. La contrainte n’est pas la beauté brute : c’est la <strong>tenue</strong> — sur mobile, en <code>prefers-reduced-motion</code>, et quand l’onglet passe en arrière-plan.',
    },
    {
      type: 'image',
      tone: 'iris',
      ratio: '16 / 9',
      label: 'FIG.01',
      caption: 'Vue d’ensemble : le nuage au repos, avant morph.',
    },
    { type: 'heading', text: 'Anatomie du système', level: 2 },
    {
      type: 'paragraph',
      html: 'Une seule géométrie instanciée, quatre états cibles (nuage → sphère → grille → tore), et un shader qui interpole entre eux selon une progression <code>0..1</code> pilotée par le scroll. Le reste — climat de couleur, turbulence, glow — n’ajoute aucun draw call.',
    },
    { type: 'schema', caption: 'Chaîne de rendu : progression → morph → climat → rendu.' },
    {
      type: 'quote',
      text: 'La matière ne doit pas distraire du texte : elle doit lui donner de la profondeur.',
      cite: 'Note de direction artistique',
    },
    { type: 'heading', text: 'Exploration visuelle', level: 2 },
    {
      type: 'paragraph',
      html: 'Quelques itérations sur la densité, le blending et la palette. Chaque piste est mesurée au FPS avant d’être retenue.',
    },
    {
      type: 'gallery',
      caption: 'Itérations : densité, blending additif vs normal, virage chaud.',
      items: [
        { tone: 'prime', label: 'ITER.01' },
        { tone: 'iris', label: 'ITER.02' },
        { tone: 'blue', label: 'ITER.03' },
        { tone: 'amber', label: 'ITER.04' },
      ],
    },
    { type: 'heading', text: 'Prototype interactif', level: 2 },
    {
      type: 'paragraph',
      html: 'Le meilleur schéma reste la chose elle-même. Ci-dessous, le système tourne en direct : faites défiler à l’intérieur pour déclencher le morph.',
    },
    {
      type: 'prototype',
      url: '/',
      title: 'epure — live',
      caption: 'Prototype embarqué (rendu réel, défilement isolé).',
    },
    {
      type: 'paragraph',
      html: 'Résultat : une couche vivante, dégradable proprement, qui reste au service de la lecture. La suite du journal détaillera le bloom maison et la dégradation FPS réversible.',
    },
  ],
}

const bloom: Article = {
  slug: 'bloom-maison-sans-postprocessing',
  category: { key: 'architecture', label: 'Architecture' },
  service: 'application-web',
  kicker: 'JOURNAL · WEBGL',
  title: 'Un bloom maison, sans librairie',
  excerpt:
    'Pourquoi on a retiré la lib postprocessing pour reconstruire un bloom léger — compatible SSR et three r0.171.',
  date: '2026-07-11',
  author: 'Studio ÉPURE',
  readingTime: 5,
  cover: { tone: 'iris', label: 'COVER · BLOOM' },
  blocks: [
    {
      type: 'paragraph',
      html: 'La lib <code>postprocessing</code> cassait le SSR et se brouillait avec three r0.171. On l’a remplacée par une passe additive maison — plus légère, contrôlable, <strong>zéro dépendance</strong>.',
    },
    { type: 'heading', text: 'Le principe', level: 2 },
    {
      type: 'paragraph',
      html: 'Extraire les hautes lumières, flouter en deux passes séparables, recomposer en <em>additif</em>. Le tout dans une poignée de shaders, activé seulement quand le budget FPS le permet.',
    },
    { type: 'image', tone: 'iris', ratio: '16 / 9', label: 'FIG.01', caption: 'Extraction des hautes lumières puis flou séparable.' },
    { type: 'quote', text: 'La meilleure dépendance est celle qu’on n’ajoute pas.', cite: 'Principe d’ingénierie' },
  ],
}

const fps: Article = {
  slug: 'degradation-fps-reversible',
  category: { key: 'conseils', label: 'Conseils' },
  service: 'application-web',
  kicker: 'JOURNAL · PERFORMANCE',
  title: 'Une dégradation FPS réversible',
  excerpt:
    'Quand le framerate chute, le système se simplifie par paliers — puis revient à pleine qualité dès que possible.',
  date: '2026-07-04',
  author: 'Studio ÉPURE',
  readingTime: 6,
  cover: { tone: 'amber', label: 'COVER · FPS' },
  blocks: [
    {
      type: 'paragraph',
      html: 'Un fond animé ne doit jamais figer la page. On mesure le FPS en continu ; sous un seuil, on coupe d’abord le bloom, puis on allège les nœuds — et on <strong>rétablit</strong> dès que ça respire.',
    },
    { type: 'heading', text: 'Les paliers', level: 2 },
    { type: 'list', items: ['Palier 0 — pleine qualité', 'Palier 1 — bloom coupé', 'Palier 2 — densité réduite'] },
    { type: 'image', tone: 'amber', ratio: '16 / 9', label: 'FIG.01', caption: 'Les paliers de dégradation, tous réversibles.' },
  ],
}

// Jamais en production (FR-002) : la condition retire la démonstration du bundle.
const articles: Record<string, Article> = import.meta.dev
  ? { [demo.slug]: demo, [bloom.slug]: bloom, [fps.slug]: fps }
  : {}

/** Recherche stricte : `undefined` si le slug n’existe pas (→ 404). */
export function findArticle(slug?: string): Article | undefined {
  return slug ? articles[slug] : undefined
}

/** Liste des articles, les plus récents d’abord. */
export function listArticles(): Article[] {
  return Object.values(articles).sort((a, b) => (a.date < b.date ? 1 : -1))
}

const MONTHS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.']
/** Date FR déterministe (pas de mismatch d’hydratation). */
export function formatDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number)
  return `${d} ${MONTHS[m! - 1]} ${y}`
}

/* ------------------------------------------------------------------
 | Accès API (Laravel/Filament). La démonstration ne sert QUE sans API :
 | une panne donne une erreur, jamais un faux contenu ni une 404.
 * ------------------------------------------------------------------ */
/**
 * Résout la base d'API. À appeler UNE FOIS dans le setup (contexte Nuxt sync) :
 * useRuntimeConfig() ne doit pas être appelé après un `await` (contexte perdu).
 * La base est ensuite passée explicitement aux fetchers.
 */
export function resolveApiBase(): string {
  const cfg = useRuntimeConfig()
  const base = import.meta.server
    ? (cfg.apiInternalBase as string) || (cfg.public.apiBase as string)
    : (cfg.public.apiBase as string)
  return base || ''
}

/** Base de l'API des articles, `null` sans API. Base vide + CMS actif = même origine (prod). */
export function resolveArticleApi(): string | null {
  const enabled = Boolean(useRuntimeConfig().public.cmsEnabled)
  const base = resolveApiBase()
  return enabled || base ? base : null
}

async function getJson(url: string, ms = 3000): Promise<unknown> {
  try {
    // `signal` et non `timeout` : voir fetchHome.
    return await $fetch<unknown>(url, { signal: AbortSignal.timeout(ms), retry: 0 })
  } catch (err) {
    const e = err as { statusCode?: number, name?: string, cause?: { name?: string } }
    const timeout = e.name === 'TimeoutError' || e.cause?.name === 'TimeoutError'
    throw createError({ statusCode: timeout ? 504 : e.statusCode === 404 ? 404 : 503 })
  }
}

const invalid = () => createError({ statusCode: 502 })
const isCard = (x: unknown): x is Article => {
  const a = x as Partial<Article> | null
  return typeof a?.slug === 'string' && typeof a.title === 'string' && typeof a.date === 'string' && typeof a.cover === 'object' && a.cover !== null
}

/** Liste des articles (démonstration si `api` est `null`). */
export async function fetchArticleList(api: string | null, ms?: number): Promise<Article[]> {
  if (api === null) return listArticles()
  const data = await getJson(`${api}/api/v1/articles`, ms).catch((err) => {
    throw err.statusCode === 404 ? createError({ statusCode: 503 }) : err
  })
  if (!Array.isArray(data) || !data.every(isCard)) throw invalid()
  return data
}

/** Un article par slug ; `undefined` s'il n'existe pas (→ 404). */
export async function fetchArticle(slug: string, api: string | null): Promise<Article | undefined> {
  if (api === null) return findArticle(slug)
  let data: unknown
  try {
    data = await getJson(`${api}/api/v1/articles/${encodeURIComponent(slug)}`)
  } catch (err) {
    if ((err as { statusCode?: number }).statusCode === 404) return undefined
    throw err
  }
  if (!isCard(data) || !Array.isArray(data.blocks)) throw invalid()
  return data
}

/** Couleur d’accent associée à une teinte de média. */
export function toneVar(tone: Tone = 'prime'): string {
  return {
    prime: 'var(--prime)',
    iris: 'var(--iris)',
    blue: 'var(--prime-2)',
    amber: 'var(--amber)',
  }[tone]
}
