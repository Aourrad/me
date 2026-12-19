# Tasks: Contenu de la home servi par le CMS (structure fixe)

**Input**: `specs/001-home-cms/` (plan.md, spec.md, research.md, data-model.md, contracts/home-api.md)
**Tests**: inclus (constitution VI). Contrat détaillé : `docs/designs/home-cms.md` § Contrat.

## Phase 1: Setup

- [X] T001 Mettre à jour Playwright : `npm i -D @playwright/test@latest` (FR-017) dans package.json et package-lock.json
- [X] T002 [P] Ajouter `public.cmsEnabled: false` à `runtimeConfig` (alimenté par `NUXT_PUBLIC_CMS_ENABLED`, research R2) dans nuxt.config.ts
- [X] T003 [P] Ajouter `NUXT_PUBLIC_CMS_ENABLED: "true"` au service `web` dans docker-compose.yml et docker-compose.prod.yml, et une ligne commentée dans .env.example
- [X] T004 [P] Ajouter `repo` (URL du dépôt GitHub public) dans app/utils/profile.ts

## Phase 2: Foundational (contrat partagé, bloque toutes les stories)

- [X] T005 Créer shared/home-content.json : contenu actuel d'app/pages/index.vue (`projects`, `steps`, `aiHub`, `aiNodes`, `stack`, titres/leads de about, projets, methode, ia, stack) au format du contrat, plus `colophon { title, body }` décrivant l'architecture sans affirmer la source
- [X] T006 Créer shared/home-content.invalid.json : tableau `{ name, path, value }` (`"__delete__"` supprime) couvrant clé manquante, `null`, 4e étape, 2 nœuds, 7 nœuds, `k` en double, `href: "javascript:alert(1)"`, `href: "http://x"`, `href: "//evil.example"`, `img: "https://x/a.png"`, texte de 121 caractères pour un `title`, `tags` à 5 éléments
- [X] T007 Écrire test/homeContent.spec.ts : `isHomeContent` accepte shared/home-content.json et rejette chaque variante de shared/home-content.invalid.json (doit échouer avant T008)
- [X] T008 Implémenter shared/homeContent.ts : type `HomeContent` et `isHomeContent(x: unknown)` pur, sans dépendance, appliquant : `str(1..120)` title, `str(1..400)` lead, `k: str(1..40)` (stack : `str(1..24)`), `h: str(1..80)`, `p: str(1..300)`, `b: str(1..40)`, `d: str(1..160)`, `body: str(1..600)`, `tags: [str(1..30)] (0..4)`, `projets.items (1..6)`, `methode.steps` exactement 3, `ia.nodes (3..6)`, `stack.items (3..8)`, `k` unique par liste, `lien` = `https://…` | `/` non suivi de `/` | `#…`, `img` = `/` non suivi de `/`, aucun `null`, clés inconnues ignorées ; exporter aussi `applyVariant(base, variant)` pour les tests

## Phase 3: User Story 1 — le visiteur voit le contenu du back-office (P1) 🎯 MVP

**Goal**: la home lit `GET /api/v1/home` (SSR et navigation client), structure inchangée.
**Independent Test**: backend avec contenu valide → `data-source="cms"` au premier chargement et après retour depuis un article.

- [X] T009 [P] [US1] Créer la migration backend/database/migrations/2026_12_19_000001_add_sections_to_pages_table.php (colonne JSON nullable `sections`, `down()` la supprime)
- [X] T010 [P] [US1] Ajouter `sections` à `$fillable` et `$casts` (`array`) dans backend/app/Models/Page.php
- [X] T011 [P] [US1] Copier shared/home-content.json et shared/home-content.invalid.json dans backend/database/data/
- [X] T012 [US1] Créer backend/database/seeders/HomeContentSeeder.php : lit database/data/home-content.json et remplit `sections` de la ligne `home` (créée si absente) uniquement si `sections` est vide ; l'appeler dans backend/database/seeders/DatabaseSeeder.php
- [X] T013 [US1] Créer backend/app/Http/Controllers/Api/HomeController.php (`show` : `sections` de la ligne `home`, sinon 404) et la route `GET v1/home` dans backend/routes/api.php
- [X] T014 [P] [US1] Créer backend/phpunit.xml (SQLite mémoire), backend/tests/TestCase.php et backend/tests/Feature/HomeApiTest.php : après seed, 200 et corps égal à database/data/home-content.json ; sans ligne, 404
- [X] T015 [US1] Écrire test/useHomeContent.spec.ts : `fetchHome` avec `$fetch` simulé → `static` (cmsEnabled false, aucun appel), `cms` en SSR (base interne), `cms` côté client avec base publique vide (URL relative `/api/v1/home`), `fallback` + reason `timeout`, `http` (500), `network`, `invalid` (dont une seule section invalide → tout le contenu embarqué) ; vérifier `{ timeout: 1500, retry: 0 }`
- [X] T016 [US1] Implémenter app/composables/useHomeContent.ts : drapeau et base lus dans le setup, `fetchHome(opts)` exporté, `useAsyncData('home', …)`, `console.warn('[home-content] fallback', { reason, ms })`, résultat `{ content, source, reason? }`
- [X] T017 [US1] Brancher app/pages/index.vue : supprimer `projects`, `steps`, `aiHub`, `aiNodes`, `stack` et les titres/leads en dur, lire `content.<section>` ; kickers, ids, `align`, `navLinks`, hero et SEO inchangés ; passer `colophon`, `source`, `reason` à SiteFooter
- [X] T018 [P] [US1] Dans app/components/home/MethodSection.vue, dériver les noms du HUD de `steps[i].b.toUpperCase()` au lieu de la liste en dur
- [X] T019 [US1] Dans app/components/experience/SiteFooter.vue, ajouter le colophon : titre, texte (interpolation, jamais `v-html`), lien `profile.repo`, libellé « Contenu servi par Laravel + Filament » (`cms`) ou « Contenu embarqué » (`fallback`/`static`), attribut `data-source`, `reason` visible si `useDebugFlag()` ; tokens CSS, zéro border-radius
- [X] T020 [US1] Étendre e2e/home.spec.ts : `data-source="static"`, ordre des ids `hero, about, projets, methode, ia, stack`, textes du colophon dans le HTML

## Phase 4: User Story 2 — édition sûre dans Filament (P2)

**Goal**: formulaire à champs fixes, mêmes règles que la garde, ligne `home` hors de Pages.
**Independent Test**: enregistrer un contenu valide → visible ; `javascript:` ou 4e étape → refus.

- [X] T021 [P] [US2] Créer backend/tests/Feature/HomeContentRulesTest.php : `HomeContentRules::rules()` accepte database/data/home-content.json et rejette chaque variante de home-content.invalid.json (doit échouer avant T022)
- [X] T022 [US2] Créer backend/app/Support/HomeContentRules.php : règles Laravel identiques à T008 (`required|string|max:N`, `array|min|max`, `size:3` pour les étapes, `distinct` sur `*.k`, `regex` pour lien et img) et `normalize(array)` (listes `array_values`, clés optionnelles vides retirées)
- [X] T023 [US2] Créer backend/app/Filament/Pages/HomeContent.php et sa vue resources/views/filament/pages/home-content.blade.php : `Tabs` (À propos, Projets, Méthode, IA, Stack, Colophon), `Repeater` bornés (projets/nœuds/stack réordonnables, étapes 3 fixes non ajoutables ni supprimables), règles de `HomeContentRules`, enregistrement : `normalize` puis `Validator::make(...)->validate()` puis écriture dans `sections`
- [X] T024 [P] [US2] Exclure `slug = home` dans backend/app/Filament/Resources/PageResource.php (`getEloquentQuery()`)
- [X] T025 [P] [US2] Remplacer le slug `home` par `exemple` dans backend/database/seeders/PageSeeder.php
- [X] T026 [US2] Créer backend/tests/Feature/HomeContentPageTest.php (Livewire) : un admin enregistre via la page Filament, puis `GET /api/v1/home` est accepté par `HomeContentRules` (listes en tableaux, aucun `null`) ; une 4e étape est refusée

## Phase 5: User Story 3 — repli quand le back-office est indisponible (P2)

**Goal**: aucun écran d'erreur, `fallback` avec raison.
**Independent Test**: backend coupé ou contenu invalide → contenu embarqué, `fallback`, raison avec `?debug`.

- [X] T027 [US3] Couvert par T015 (cas `fallback`, contenu partiellement invalide) : cocher après T015 vert

## Phase 6: User Story 4 — développement et CI sans back-office (P3)

**Goal**: `static` sans configuration, CI bloquante.
**Independent Test**: CI rouge sur une variante invalide introduite dans le contenu embarqué.

- [X] T028 [P] [US4] Ajouter à test/homeContent.spec.ts un test d'égalité entre shared/*.json et backend/database/data/*.json
- [X] T029 [US4] Créer .github/workflows/ci.yml : job front (`npm ci`, `npm run typecheck`, `npm test`, `npx playwright install --with-deps chromium`, `npm run test:e2e`) et job backend (`shivammathur/setup-php` 8.2, `composer install`, `php artisan test`) sur push et pull_request

## Phase 7: Polish

- [X] T030 [P] README.md : remplacer le contrat de la home par un renvoi vers shared/homeContent.ts et les fixtures ; noter que `pages/{slug}` ne sert pas la home ; marquer la TODO BlockRenderer comme obsolète pour la home
- [X] T031 [P] Docblocks : backend/app/Http/Resources/PageResource.php, backend/routes/api.php et app/composables/useCmsContent.ts précisent qu'ils ne servent pas la home
- [X] T032 Retirer le Sync Impact Report en tête de .specify/memory/constitution.md
- [X] T033 Lancer `npm run typecheck`, `npm test`, `npm run test:e2e` et consigner le résultat (PHPUnit : CI, research R6) — 2026-12-19 : typecheck OK, Vitest 56/56, Playwright 4/4 (port 3100, le 3000 étant pris par une autre app). PHPUnit non exécuté localement (pas de PHP) : 1er run en CI.

## Dependencies

- Phase 1 → Phase 2 (T005–T008) → stories.
- US1 : T009–T013 (backend) en parallèle de T015–T019 (front) ; T020 après T017–T019.
- US2 dépend de T009–T011 ; T022 avant T023 et T026.
- US3 dépend de T016. US4 dépend de T011 et T001.
- Polish en dernier.

## Parallel Examples

- US1 : `T009 T010 T011 T014 T018` ensemble.
- US2 : `T021 T024 T025` ensemble.

## Implementation Strategy

MVP = Phases 1–3 (US1) : la home sert le contenu CMS avec repli. Puis US2 (édition sûre), US3 (vérification du repli), US4 (CI), Polish. Tests backend exécutés en CI uniquement (pas de PHP local).
