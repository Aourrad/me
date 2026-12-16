# ÉPURE — Studio (Nuxt 4 + WebGL)

Landing one-page immersive : expérience WebGL scroll-pilotée (particules « neuronales » qui morphent et communiquent), curseur custom magnétique, cartes 3D Atropos, contenu prêt à brancher sur un CMS Laravel/Filament.

## Stack

- **Nuxt 4** (SSR activé — le texte des sections est dans le HTML pour le SEO ; seul le WebGL est client-only)
- **Vue 3**, **Tailwind CSS**
- **Three.js** (InstancedMesh + morph GPU, 1 draw call), bloom maison, réseau neuronal réactif à la souris
- **Lenis** (scroll fluide qui pilote toute l'expérience via `progress` 0..1)
- **SplitType** (reveal des titres), **Atropos** (cartes 3D)

## Démarrage

```bash
npm install
cp .env.example .env      # laisser NUXT_PUBLIC_API_BASE vide pour le contenu de repli
npm run dev               # http://localhost:3000
```

Build : `npm run build && npm run preview`. Typecheck : `npm run typecheck`.

## Structure (Nuxt 4)

```
app/                          # srcDir par défaut, ~ pointe ici
  app.vue                     # racine + <NuxtPage>
  pages/index.vue             # LA page : assemble Lenis + canvas + sections + cartes
  components/experience/
    ExperienceCanvas.vue      # monte le moteur WebGL (client-only), relaie la souris
    CustomCursor.vue          # curseur point+anneau+coordonnées, hover via elementFromPoint
    SectionBlock.vue          # bloc de section réutilisable (reveal SplitType) → mappable CMS
  composables/
    useExperience.ts          # MOTEUR 3D pur (aucune dépendance Vue), retourne { dispose, setMouseScreen, setTheme, setShift }
    storyline.ts              # scroll → sections → formes (table STORY : quelle forme sur quelle section)
    scrollScenes.ts           # boucle rAF partagée des scènes au scroll (lectures groupées, dernière mise à jour hors écran)
    useCmsContent.ts          # seam vers l'API Laravel (contenu en blocs typés)
  assets/css/main.css         # tokens CSS, curseur, transitions de page
server/                       # (racine) API Nitro si besoin de BFF
shared/                       # (racine) types partagés app/serveur
public/                       # (racine) assets statiques
nuxt.config.ts, tailwind.config.ts
```

Point d'architecture : `useExperience.ts` ne touche jamais au DOM applicatif (pas de Lenis, pas de SplitType dedans). Il reçoit une fonction `getProgress()` et une position souris. Tout le reste (scroll, curseur, cartes) vit dans les composants. Ça garde le moteur testable et remplaçable.

## Contrat CMS (à implémenter côté Laravel)

`useCmsPage(slug)` attend `GET {NUXT_PUBLIC_API_BASE}/api/v1/pages/{slug}` renvoyant :

```json
{
  "slug": "home",
  "seo": { "title": "...", "description": "...", "ogImage": "..." },
  "blocks": [
    { "type": "hero", "id": "s0", "kicker": "§00 · STUDIO", "title": "...", "lead": "..." },
    { "type": "section", "id": "s1", "align": "r", "kicker": "FONDATION", "title": "...", "lead": "..." },
    { "type": "steps", "id": "plan", "kicker": "MÉTHODE", "title": "...", "items": [{ "n": "01", "b": "...", "p": "..." }] },
    { "type": "services", "id": "s3", "kicker": "SUITE", "title": "...", "items": [{ "k": "SRV.01", "h": "...", "p": "..." }] },
    { "type": "cta", "id": "cta", "title": "Démarrer un projet" }
  ]
}
```

Tant que `NUXT_PUBLIC_API_BASE` est vide, la page utilise le contenu de repli codé en dur dans `index.vue` — aucun backend requis pour développer le front.

## Reprise sur Claude Code (CLI)

Ce projet est prêt à être repris en CLI. Étapes recommandées :

1. **Init repo GitLab** (monorepo à terme) :
   ```
   apps/nuxt/     ← ce dossier
   apps/laravel/  ← backend + Filament (à venir)
   infra/         ← Docker, CI/CD
   ```
2. **Vérifier le front tourne** : `npm install && npm run dev`, valider l'expérience.
3. **Spec Kit** : `specify init`, rédiger `constitution` (modulaire, SSR/SEO, tests, WCAG, security-by-design), puis `specify → plan → tasks` par module (Content, Personas, Engagement, Leads, Settings).
4. **Backend Laravel** : implémenter le contrat CMS ci-dessus, blocs JSONB, auth Keycloak (OIDC) sur `/admin`, Filament.
5. **Brancher le contenu** : remplacer le repli d'`index.vue` par `useCmsPage('home')` et un `<BlockRenderer>` qui mappe `block.type` → composant (`SectionBlock`, cartes, steps…).

### Tâches connues / TODO pour la CLI

- [ ] `BlockRenderer.vue` : composant qui itère `blocks[]` et rend le bon sous-composant selon `type`.
- [ ] Extraire les cartes Suite et les steps Méthode en composants dédiés (`ServiceCards.vue`, `MethodSteps.vue`) pour le mapping CMS.
- [ ] HUD optionnel (progress %, phase, FPS) : retiré de la version Nuxt, à réintroduire en composant `<Hud>` si souhaité.
- [ ] Tests : Vitest sur `useExperience` (morphPos, bornes de progress), Playwright sur le parcours scroll.
- [ ] Perf mobile : valider la densité adaptative sur appareils réels, ajuster les seuils dans `useExperience.ts`.
- [ ] Accessibilité : audit clavier + `prefers-reduced-motion` (déjà géré : scroll natif, titres statiques, pas de curseur custom).

## Notes techniques

- **Dégradation perf** : si FPS < 45 sur ~1.5s, le bloom se coupe, puis le réseau neuronal — dans cet ordre. La boucle se met en pause hors viewport (`IntersectionObserver`).
- **prefers-reduced-motion** : Lenis désactivé (scroll natif), titres révélés sans animation, curseur custom inactif.
- **three r0.171** : le bloom est fait maison (pas de lib `postprocessing`, qui exige une version incompatible et casse le SSR). Ne pas réintroduire `postprocessing` sans vérifier la compat.
- **SSR** : ne jamais importer `three`/`lenis` hors d'un `onMounted` ou d'un `<ClientOnly>` — ces libs touchent `window`.
