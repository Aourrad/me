# Tasks: Outils et sécurité expliqués à tous

## Phase 1: US1 cartes (FR-001 à FR-003)
- [X] T001 [US1] `test/stack.spec.ts`, `e2e/scenes.spec.ts` : huit cartes, icônes, « En clair », clavier et toucher
- [X] T002 [US1] `shared/home-content.json` et `backend/database/data/home-content.json` : bloc `stack`
- [X] T003 [US1] `app/utils/stack.ts` (icônes), `app/pages/index.vue` (lien vers les mesures)

## Phase 2: US2 mesures (FR-004 à FR-007)
- [X] T004 [US2] `shared/services.ts`, `test/services.spec.ts` : champ `protection` — `k` 140 et `p` 500 caractères au plus, `scope` parmi `inclus`, `option`, `tiers`, `etude`
- [X] T005 [US2] `shared/services.json`, `backend/database/data/services.json`, `services-drafts.json` : onze mesures et vocabulaire
- [X] T006 [US2] `app/pages/services/[slug].vue`, `app/assets/css/fiche.css`, `e2e/services.spec.ts`

## Phase 3: US3 base et administration (FR-007, FR-008)
- [X] T007 [US3] `backend/tests/Feature/ServiceTest.php`, `ContentVersioningTest.php` : API, formulaire, simulation, application, liste vidée, base existante
- [X] T008 [US3] `backend/database/migrations/` (nouvelle colonne ; l’ancienne migration des prestations ignore `protection`), `Service.php`, `ServiceResource.php`, `ImportContent.php`

## Phase 4: Clôture
- [ ] T009 READMEs, `docs/delivery/`, toutes les suites, quatre tailles et deux thèmes, converge, revue

**Dépendances** : T004 → T005 → T006 ; T005 → T007, T008. Phase 1 indépendante. MVP : phases 1 et 2.
