# Tasks: Retour à l'accueil là où on l'a quitté

Chaque US : test, code, vérification, commit.

## Phase 1: US1 retour à la position (FR-001 à FR-008)
- [ ] T001 [US1] `app/utils/homeOrigin.ts` et `test/homeOrigin.spec.ts` : origine illisible ou incomplète refusée
- [ ] T002 [US1] `app/composables/useHomeOrigin.ts`, `app/plugins/home-return.client.ts`, `app/components/ui/BackHome.vue`, branchés dans `app/pages/index.vue`
- [ ] T003 [US1] Liens de retour : `PageShell.vue`, `articles/index.vue`, `articles/[slug].vue`, `projets/[slug].vue`, `services/[slug].vue`, `error.vue`
- [ ] T004 [US1] Études ouvertes sans rechargement : `ProjectCards.vue`, `ProjectDialog.vue`
- [ ] T005 [US1] `e2e/navigation.spec.ts` : six origines, deux pages intermédiaires, direct, actualisation, largeur, fenêtre, section épinglée, clavier, Précédent/Suivant, molette, annulation, stockage refusé, aucune image peinte en haut

## Phase 2: US2 transition (FR-009)
- [ ] T006 [P] [US2] `app/assets/css/main.css`, `app/plugins/page-transition.client.ts` ; e2e : une transition, 320 ms, aucune pour une ancre ou en mouvement réduit, thème inchangé

## Phase 3: US3 brouillon (FR-010)
- [ ] T007 [P] [US3] `app/components/contact/ProjectForm.vue` ; `e2e/contact.spec.ts` : aller-retour, confirmation à l'actualisation, rien après l'envoi

## Phase 4: Clôture
- [ ] T008 README, `docs/delivery/`, toutes les suites, quatre tailles et deux thèmes, converge, revue de code

**Dépendances** : T001 → T002 → T003, T004 → T005. T006 et T007 indépendantes. MVP : US1.
