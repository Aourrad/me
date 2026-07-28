/**
 * Contenu d'un article (page de lecture).
 *
 * Même philosophie que useCmsPage : un article est une liste ordonnée de blocs
 * typés que le frontend mappe sur des composants (BlockRenderer). En production
 * ils viendront de l'API Laravel ; ici un contenu de repli sert la démo.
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
  cover: { tone: Tone; label?: string }
  blocks: ArticleBlock[]
}

const demo: Article = {
  slug: 'systeme-de-particules-webgl',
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

const articles: Record<string, Article> = { [demo.slug]: demo }

/** Renvoie l’article correspondant au slug, ou l’article de démo par défaut. */
export function getArticle(slug?: string): Article {
  return (slug && articles[slug]) || demo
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
