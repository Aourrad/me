# Passation → Claude Code

Ce dépôt est le frontend Nuxt 4 de la landing one-page WebGL « ÉPURE ». Il a été
initialisé et validé (build + typecheck + SSR OK) dans un environnement de chat.
Ce document te donne le contexte pour continuer en CLI. Lis aussi `CLAUDE.md`
(règles à respecter) et `README.md` (contrat CMS, vue d'ensemble).

## Démarrer

```bash
npm install          # ~1 min
npm run dev          # http://localhost:3000
npm run build        # build prod (validé)
npm run typecheck    # TS strict, exit 0
```

Node 20+ requis. `three`, `lenis`, `atropos`, `split-type` touchent `window` :
ils ne sont importés que dans `onMounted` / sous `<ClientOnly>`. Ne pas casser ça.

## État actuel (fait)

- Nuxt 4, structure `app/`, SSR activé. **Le texte des sections est dans le DOM**
  (vérifié : `curl localhost:3000 | grep MÉTHODE` renvoie le contenu) → SEO OK.
- Moteur WebGL complet porté en TS pur dans `app/composables/useExperience.ts` :
  InstancedMesh 5000 particules, morph GPU 4 états (nuage→sphère→grille→tore),
  profondeur + glow radial, champ d'étoiles de fond, système neuronal (liens
  dynamiques + impulsions), **réactivité souris** (les neurones répondent au
  curseur), bloom maison (pas de lib `postprocessing`), dégradation FPS
  (bloom puis neurones), pause hors viewport, `dispose()` propre.
- `app/pages/index.vue` : Lenis pilote le scroll → `progress` (ref 0..1) → canvas.
  4 sections + section MÉTHODE (processus 3 étapes) + cartes Atropos.
- `app/components/experience/` : `ExperienceCanvas.vue` (monte le moteur),
  `CustomCursor.vue` (curseur animé magnétique + coordonnées), `SectionBlock.vue`.
- `app/composables/useCmsContent.ts` : seam CMS. Si `NUXT_PUBLIC_API_BASE` est
  vide → contenu de repli (le prototype). Sinon `useFetch` sur l'API Laravel.
- Tokens dans `app/assets/css/main.css` + `tailwind.config.ts` (palette cyan/iris,
  Fibonacci, Space Grotesk / Geist Mono, zéro border-radius).

## TODO (ordre conseillé)

1. **`BlockRenderer.vue`** — mapper `CmsBlock[]` (voir type dans `useCmsContent.ts`)
   sur des composants Vue par `block.type`. Extraire le contenu en dur de
   `index.vue` vers des blocs, pour que la page se construise depuis le CMS.
   C'est la tâche prioritaire : elle débloque le branchement Laravel/Filament.
2. **Composants de bloc** — `HeroBlock`, `SectionBlock` (existe, à généraliser),
   `ServicesBlock` (cartes Atropos), `StepsBlock` (MÉTHODE), `CtaBlock`.
3. **Formulaire de contact** — POST vers `${apiBase}/api/v1/leads`, états
   erreur/succès, honeypot + rate-limit côté API. Interdiction : saisie de
   credentials (règle projet).
4. **SEO par page** — `useCmsPage()` renvoie déjà `seo{title,description,ogImage}`.
   Le brancher sur `useSeoMeta` quand le CMS est connecté.
5. **Pages secondaires** — `/blog`, `/blog/[slug]`, `/realisations` : SSR/prerender
   via `routeRules`. Réutiliser `BlockRenderer`.
6. **Tests** — Vitest sur `useExperience` (morph mirror = shader), Playwright sur
   le parcours scroll.

## Ne pas faire (règles dures — voir CLAUDE.md)

- Ne pas réintroduire `postprocessing` (incompatible three récent, casse SSR).
- Ne pas déplacer le texte dans le canvas (SEO).
- Ne pas importer three/lenis/atropos au top-level SSR.
- Ne pas augmenter `COUNT` / nœuds neuronaux sans mesurer les FPS.
- Zéro border-radius (sauf chanfrein CTA).
- Préserver le chemin `prefers-reduced-motion`.

## Backend attendu (rappel)

Laravel 12 + Filament (back-office), API `/api/v1/pages/{slug}` renvoyant
`{slug, seo, blocks[]}`. Auth back-office via Keycloak (OIDC, path `/admin` en
étape 1). Voir l'architecture générale discutée en amont / README.

## Note tsconfig

`noUncheckedIndexedAccess` est désactivé (hérité de Nuxt strict) pour le code
buffers/typed-arrays du moteur, où les bornes sont garanties par construction.
Le reste de `strict` est actif.
