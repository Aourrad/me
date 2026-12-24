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

Node 24 requis. `three`, `lenis`, `atropos`, `split-type` touchent `window` :
ils ne sont importés que dans `onMounted` / sous `<ClientOnly>`. Ne pas casser ça.

## État actuel (fait)

- Nuxt 4, structure `app/`, SSR activé. **Le texte des sections est dans le DOM**
  (vérifié : `curl localhost:3000 | grep MÉTHODE` renvoie le contenu) → SEO OK.
- Moteur WebGL en TS pur (`app/composables/useExperience.ts`) : morph GPU à 5 formes
  (nébuleuse→sphère→constellations→grille→tore), réseau neuronal en section IA sur
  ordinateur, paliers de résolution si la cadence chute, `dispose()` propre.
- `app/pages/index.vue` : Lenis → position en « sections » → forme, reveals, réseau.
- Contenu de la home : `useHomeContent` (CMS ou embarqué, voir README « Contrat CMS »).
- Tokens dans `app/assets/css/main.css` + `tailwind.config.ts` (palette cyan/iris,
  Fibonacci, Space Grotesk / Geist Mono, zéro border-radius).

## TODO

Voir le README (« Tâches connues ») et `specs/`.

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
