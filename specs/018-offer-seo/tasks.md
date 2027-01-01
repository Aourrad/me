# Tasks: Offre grand public et référencement

## Phase 1: US1 référencement et premier écran (FR-001, FR-002, FR-007)
- [X] T001 [US1] `e2e/home.spec.ts`, `test/profile.spec.ts` : titre et description attendus, longueurs, mots exclus
- [X] T002 [US1] `app/utils/profile.ts` ; `shared/home-content.json` et `backend/database/data/home-content.json` (`hero`)
- [X] T003 [US1] `docs/product/editorial-strategy.md` : textes retenus

## Phase 2: US2 prestations (FR-003)
- [X] T004 [P] [US2] `backend/database/data/services-drafts.json` : corrections de relecture, toujours en brouillon

## Phase 3: US3 articles (FR-004 à FR-006)
- [ ] T005 [US3] `backend/tests/Feature/ArticleTest.php` : cinq brouillons, champs de publication présents sauf la date, prestation publiée, invisibles, relance sans perte
- [X] T006 [P] [US3] `backend/database/data/articles-drafts.json` : `excerpt` 300 et `seo_description` 160 caractères au plus, `status` `draft`, `published_at` vide
- [X] T007 [US3] `backend/database/seeders/ArticleDraftSeeder.php`

## Phase 4: Clôture
- [ ] T008 `backend/README.md` (articles, accueil, brouillons déjà en base), `docs/delivery/`, toutes les suites, quatre tailles et deux thèmes, converge, revue

**Dépendances** : T005 → T006 → T007. Les trois phases sont indépendantes. MVP : phase 1.
