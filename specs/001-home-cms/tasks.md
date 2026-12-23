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

## Phase 8: Convergence

- [X] T034 CRITICAL Réparer `npm run build` : Rollup ne résout pas `../../shared/homeContent` et `../../shared/home-content.json` importés par app/composables/useHomeContent.ts (essai concluant : alias `~~/shared/…`, à déclarer aussi dans vitest.config.ts), et ajouter `npm run build` au job front de .github/workflows/ci.yml per US1/AC1, SC-005 (contradicts)
- [X] T035 CRITICAL Rendre `composer install` et l'image Docker du backend possibles : Composer refuse toutes les versions de `laravel/framework ^11.9` et l'`openspout ^4.23` requis par Filament 3.3 (avis de sécurité) ; appliquer le choix de l'utilisateur (monter Laravel/Filament, plan.md à modifier d'abord, ou ignorer des avis nommés avec justification), ajouter l'extension `exif` à backend/docker/php/Dockerfile (requise par medialibrary, absente), committer backend/composer.lock, puis relancer `php artisan test` per FR-015, plan: Laravel 11 / Filament 3.2 (contradicts)
- [X] T036 Borner la durée totale de l'appel dans app/composables/useHomeContent.ts : le `timeout` d'ofetch s'arrête à la réception des en-têtes, un corps qui ne se termine pas bloque la page sans limite ; couvrir en-têtes et corps en 1500 ms (raison `timeout`), avec un test sur un vrai serveur HTTP dans test/useHomeContent.spec.ts per FR-008, SC-003 (partial)
- [X] T037 Renseigner `profile.repo` dans app/utils/profile.ts avec l'URL du dépôt public fournie par l'utilisateur (vide aujourd'hui, donc aucun lien dans le colophon) et vérifier le lien dans e2e/home.spec.ts per FR-011 (missing)
- [X] T038 Rendre tout le footer atteignable quand il dépasse la hauteur de l'écran (app/components/experience/SiteFooter.vue, app/pages/index.vue) : avec le colophon, le nom sort de l'écran à 390x844 et l'e-mail aussi à 360x640 ; ajouter un test Playwright mobile, avec un `colophon.body` de 600 caractères per SC-006, FR-011 (partial)
- [X] T039 Afficher le refus d'une étiquette en double sur le champ concerné dans backend/app/Filament/Pages/HomeContent.php : l'erreur porte sur l'index `items.1.k` alors que le formulaire utilise des clés UUID, donc aucun message n'apparaît ; règle à poser sur les champs `k` (projets, nœuds, stack), test Livewire per US2/AC2 (partial)
- [X] T040 Aligner le calcul des longueurs entre shared/homeContent.ts (unités UTF-16) et backend/app/Support/HomeContentRules.php (caractères) : un titre de 120 caractères avec un emoji est enregistré puis rejeté par le site ; ajouter un cas valide partagé, testé des deux côtés per FR-006 (contradicts)
- [X] T041 Refuser `/\hôte` et `/<tabulation>/hôte` dans `LINK` et `PATH` (shared/homeContent.ts et backend/app/Support/HomeContentRules.php), que le navigateur ouvre comme `//hôte` ; ajouter les variantes à shared/home-content.invalid.json et à sa copie backend per FR-006 (partial)
- [X] T042 Permettre l'édition quand la home n'a pas encore de contenu : sans seed, le formulaire de backend/app/Filament/Pages/HomeContent.php n'a aucune étape et interdit d'en ajouter, donc rien ne peut être enregistré ; préremplir depuis database/data/home-content.json, test Livewire per FR-005, Edge Cases (partial)
- [X] T043 Supprimer le chevauchement des nœuds d'app/components/home/AiOrchestra.vue à 360x640 avec 3 et 6 nœuds, ou resserrer les bornes des deux côtés per plan: research R8 (partial)
- [X] T044 Fermer les ports et le montage de dev en prod dans docker-compose.prod.yml : `ports: []` et `volumes: []` n'enlèvent rien (Compose fusionne les listes), PostgreSQL reste publié avec `secret` ; utiliser `!reset []`, exiger `DB_PASSWORD`, vérifier avec `docker compose config` (revue sécurité S1, préexistant)
- [X] T045 Plus d'admin par défaut en prod : passer `ADMIN_*` au service `api`, les lire via `config()` (cache de config), échouer au seed en production sans mot de passe (backend/database/seeders/DatabaseSeeder.php), et limiter `canAccessPanel` (backend/app/Models/User.php) à une liste d'administrateurs ; tests (revue sécurité S2, S3)
- [X] T046 Faire arriver le nouveau code en prod : le volume `backend_code` masque l'image au redéploiement (docker-compose.prod.yml), servir le code depuis l'image ou synchroniser le volume au déploiement (revues code 2, sécurité S7)
- [X] T047 Compléter T041 : refuser aussi `\n`, `\r` et tout blanc dans `LINK`/`PATH` (`/\n/hôte` passe `PATH`), ancrage de fin strict en PHP (drapeau `D`), variantes dans les fixtures (revue sécurité S4, revue code nit)
- [X] T048 Compléter T039 : toutes les erreurs du second validateur (index numériques contre clés UUID des Repeater, dont tags > 30 caractères) doivent s'afficher ; règles sur les champs ou remappage, test Livewire (revue code 3)
- [X] T049 Configurer les proxys de confiance (backend/bootstrap/app.php) et `SESSION_SECURE_COOKIE` en prod : la limitation de connexion est partagée par tous les visiteurs (revue sécurité S6, S5 partiel)
- [X] T050 CI : `permissions: { contents: read }` et actions tierces épinglées par SHA dans .github/workflows/ci.yml (revue sécurité S8)
- [X] T051 Stabiliser e2e « reduced-motion : navigation clavier » (e2e/home.spec.ts), intermittent avant le lot A (17/20 sur c050c5b) ; surveiller aussi « scroll-spy » ; le job e2e de la CI est bloquant per FR-015, SC-005 (rapport lot A)
- [X] T052 Passer la CI en Node 24 (.github/workflows/ci.yml) : `npm ci` échoue avec le lock sous Node 20 et 22 (revue lot F)
- [X] T053 Conserver le schéma HTTPS d'un terminateur TLS amont : docker/edge/_proxy.inc écrase `X-Forwarded-Proto` par `http`, l'admin serait bloqué en contenu mixte ; vérifier les URL générées et documenter dans backend/README.md (revue lot F)
- [X] T054 Éviter les 502 après redéploiement : `edge` et `api-nginx` résolvent leurs upstreams une seule fois ; ajouter `depends_on` avec `restart: true` (docker-compose.prod.yml), aussi pour `api-nginx` → `api` (revue finale I1)
- [X] T055 Corriger la doc : retirer ou avertir sur « supprimer le compte puis reseeder » (écrase les articles et la page de démo), `opcache.validate_timestamps`, `GET /api/v1/home` dans le tableau d'API (backend/README.md), Node 24 dans HANDOFF.md, ignorer les assets publiés par `filament:assets` (backend/.gitignore) (revue finale I2 et mineurs)
