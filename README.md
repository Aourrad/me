# ÉPURE — Studio (Nuxt 4 + WebGL)

Landing one-page immersive : expérience WebGL scroll-pilotée (un nuage de particules qui raconte la page en 5 formes), curseur custom magnétique, cartes 3D Atropos, contenu prêt à brancher sur un CMS Laravel/Filament.

## Stack

- **Nuxt 4** (SSR activé — le texte des sections est dans le HTML pour le SEO ; seul le WebGL est client-only)
- **Vue 3**, **Tailwind CSS**
- **Three.js** (InstancedMesh + morph GPU, 1 draw call), réseau neuronal en section IA (ordinateur), bloom maison désactivé par défaut
- **Lenis** (scroll fluide qui pilote toute l'expérience via `progress` 0..1)
- **SplitType** (reveal des titres), **Atropos** (cartes 3D)

## Démarrage

```bash
npm install
cp .env.example .env      # laisser NUXT_PUBLIC_API_BASE vide pour le contenu de repli
npm run dev               # http://localhost:3000
```

Build : `npm run build && npm run preview`. Typecheck : `npm run typecheck`.

Production : fournir `APP_URL`, `APP_KEY`, `DB_PASSWORD`, `ADMIN_EMAIL` et `ADMIN_PASSWORD` dans un `.env` racine non commité (voir `backend/README.md`, « Production »).

**Référencement et mesure** (`specs/006-seo-performance/guide.md`) : adresse publique saisie dans
l'admin, `/robots.txt`, `/sitemap.xml`, et Umami facultatif (`--profile stats`).

## Structure (Nuxt 4)

```
app/                          # srcDir par défaut, ~ pointe ici
  app.vue                     # racine + <NuxtPage>
  pages/index.vue             # LA page : assemble Lenis + canvas + sections + cartes
  components/experience/
    ExperienceCanvas.vue      # monte le moteur WebGL (client-only), relaie la souris ; motif si la première image tarde (150 ms à 3 s)
    CustomCursor.vue          # curseur point+anneau+coordonnées, hover via elementFromPoint
    SectionBlock.vue          # bloc de section réutilisable (reveal SplitType) → mappable CMS
  composables/
    useExperience.ts          # MOTEUR 3D pur (aucune dépendance Vue), retourne { dispose, setMouseScreen, setTheme, setShift }
    storyline.ts              # scroll → sections → formes (table STORY : quelle forme sur quelle section)
    useHomeOrigin.ts          # « ← Accueil » : mémorise l'endroit quitté (onglet), y ramène, rend le focus
    scrollScenes.ts           # boucle rAF partagée des scènes au scroll (lectures groupées, dernière mise à jour hors écran)
  components/ui/BackHome.vue  # lien commun de retour à l'accueil (à utiliser partout à la place d'un lien vers `/`)
  assets/css/main.css         # tokens CSS, curseur, transitions de page
server/                       # (racine) API Nitro si besoin de BFF
shared/                       # (racine) types partagés app/serveur
public/                       # (racine) assets statiques
nuxt.config.ts, tailwind.config.ts
```

Point d'architecture : `useExperience.ts` ne touche jamais au DOM applicatif (pas de Lenis, pas de SplitType dedans). Il reçoit une fonction `getProgress()` et une position souris. Tout le reste (scroll, curseur, cartes) vit dans les composants. Ça garde le moteur testable et remplaçable.

## Contrat CMS

**Home** : structure fixée dans le code (ids, kickers, ordre, storyline), contenu servi par
`GET /api/v1/home` (Laravel, page Filament « Contenu de la home »). Contrat exécutable :
`shared/homeContent.ts` (garde `isHomeContent`), fixtures `shared/home-content.json` (valide,
aussi contenu embarqué) et `shared/home-content.invalid.json` (variantes rejetées), copiées dans
`backend/database/data/` (test d'égalité). Activé par `NUXT_PUBLIC_CMS_ENABLED=true` ; sinon
contenu embarqué. Panne, délai > 1500 ms ou contenu invalide → repli complet, raison visible
avec `/coulisses?debug`. Design : `docs/designs/home-cms.md`, spec : `specs/001-home-cms/`.

**Champs facultatifs** (`specs/004-contenu-projets/data-model.md`) : `about.skills` (domaines),
`projets.items[].detail` (fiche en fenêtre modale, avec `schema` : `sso`, `cicd` ou `rag`), `faq` et
`stack.items[].plain` (« En clair », `specs/005-scenes/`), `site.url` et `site.googleVerification`
(onglet « Référencement », `specs/006-seo-performance/`).
Absents : rien n'est affiché. Une carte avec fiche ouvre la fiche ; son lien y est repris.

**Blocs avec texte par défaut** (`specs/008-commercial-positioning/contracts/home-content.md`) : `hero`, `footer`,
`parcours`. Absents, le site affiche leur version embarquée. `php artisan content:import` les ajoute à un contenu existant.

**Liens des cartes projets** : une carte n'est cliquable que si sa destination existe
(`app/utils/cardLink.ts`, `app/composables/useCardLink.ts`). `#projets` ou un chemin inconnu du routeur → lecture seule. Limites :
un slug d'article inconnu ou une autre ancre restent des liens ; un fichier servi hors routeur
(`public/`, `/storage`, `/admin`) doit être donné en `https://`.

**Parcours** : `/parcours`, expériences du bloc `parcours` ; introduction, formation et langues dans `app/pages/parcours.vue`.

**Coulisses** : `/coulisses`, colophon, provenance du contenu affiché et lien vers le code.

**Services** : `/services` et `/services/[slug]` lisent `GET /api/v1/services` (page Filament « Services » : textes, ordre,
publication en un clic). Garde et repli : `shared/services.ts`, copie embarquée `shared/services.json` identique à
`backend/database/data/services.json`. La migration crée cinq fiches publiées et trois brouillons.
La copie embarquée ne sert que sans CMS. CMS en panne : aucune fiche, `/services`, les fiches et `/sitemap.xml` répondent 503, pour
qu'une fiche dépubliée ne réapparaisse jamais (`specs/014-contact-resilience/`). Spec : `specs/009-digital-services/`.

**Protection du site** : une prestation peut porter `protection` (`k`, `p`, `scope` : `inclus`, `option`, `tiers` ou `etude`), affichée
sous `#protection` de sa fiche. La Stack de l'accueil y mène si l'hébergement en a. Spec : `specs/017-stack-security/`.

**Études de cas** : `/projets/[slug]` lit `GET /api/v1/case-studies` (page Filament « Études de cas » ; publier demande de confirmer
le droit de montrer le projet). Garde et repli : `shared/caseStudies.ts`, copie embarquée `shared/case-studies.json` (ÉPURE), identique à
`backend/database/data/case-studies.json`. Une carte de l'accueil y mène si son lien est `/projets/<adresse>` et l'étude publiée ;
`php artisan content:import --apply` pose ce lien sur les cartes d'un contenu existant.
En panne, même règle que les services. Le dépôt est public : compléter les brouillons dans
l'admin, jamais dans `case-studies-drafts.json`. Spec : `specs/012-project-case-studies/`.

**Journal** : `/articles` lit `GET /api/v1/articles` (page Filament « Journal »). Publier exige date, résumé, catégorie et prestation ;
brouillons et dates futures restent invisibles. « Journal » n'apparaît au pied de l'accueil et au plan du site qu'avec un article
publié. Les articles de démonstration ne sont visibles qu'avec `npm run dev` sans API. Déploiement : `php artisan migrate`.
Spec : `specs/013-journal-seo-acquisition/`.

**IA** : `/intelligence-artificielle` lit le même contenu que l'accueil (`ia` et `iaPage`, onglets Filament « IA » et « Page IA »).
`php artisan content:import --replace=ia` montre le remplacement d'un bloc déjà en base ; `--apply` l'écrit, version précédente restaurable.

**Contact** : `/contact`, `/mentions-legales` et `/confidentialite` lisent `GET /api/v1/project-requests/form`
(`shared/projectRequest.ts`, `specs/011-project-request-management/`). Sans API, ou sans identité légale en production,
un lien e-mail remplace le formulaire. Vérification anti-robots Turnstile facultative (`specs/014-contact-resilience/`).
Variables : `backend/README.md`, « Demandes de projets ».

**Pages à blocs** (`GET /api/v1/pages/{slug}`, `BlockRenderer`) : chemin
générique de l'API, sans consommateur côté front à ce jour ; il ne sert pas la home. Exemple semé : slug `exemple`.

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
5. **Brancher le contenu** : fait pour la home via `useHomeContent` (contrat à structure fixe, voir « Contrat CMS »).

### Tâches connues / TODO pour la CLI

- [x] ~~`BlockRenderer.vue` pour la home~~ : obsolète, la home a un contrat à structure fixe (`specs/001-home-cms/`). `BlockRenderer` reste pour les articles.
- [x] Cartes et étapes déjà extraites (`ProjectCards`, `MethodSection`, `AiOrchestra`, `StackList`).
- [ ] HUD optionnel (progress %, phase, FPS) : retiré de la version Nuxt, à réintroduire en composant `<Hud>` si souhaité.
- [x] Tests : Vitest (`test/`), Playwright (`e2e/`), mesure de laboratoire (`e2e/perf.mjs`).
- [ ] Perf mobile : valider la densité adaptative sur appareils réels, ajuster les seuils dans `useExperience.ts`.
- [ ] Accessibilité : essai au lecteur d'écran (clavier, contrastes et mouvement réduit sont couverts).

## Notes techniques

- **Dégradation perf** : sous 45 img/s pendant 1,5 s, la résolution passe à ×0,75 puis ×0,5 (réseau neuronal coupé) ; un palier sans effet est annulé (`nextQuality`, `app/utils/motion.ts`). La boucle se met en pause hors viewport.
- **Mouvement** : durées, courbes et amortissements dans `app/utils/motion.ts` ; règles dans `specs/002-motion-experience/`.
- **prefers-reduced-motion** (pris en compte à chaud) : scroll natif, titres statiques, scène qui ne bouge qu'au défilement, pas de curseur custom.
- **three r0.171** : le bloom est fait maison (pas de lib `postprocessing`, qui exige une version incompatible et casse le SSR). Ne pas réintroduire `postprocessing` sans vérifier la compat.
- **SSR** : ne jamais importer `three`/`lenis` hors d'un `onMounted` ou d'un `<ClientOnly>` — ces libs touchent `window`.
