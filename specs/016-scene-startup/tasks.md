# Tasks: Démarrage de la scène 3D

## Phase 1: US1 et US2 motif de démarrage (FR-001 à FR-008, FR-010)
- [x] T001 [US1] `e2e/loader.spec.ts` : moteur retardé, prêt avant le seuil, bouton utilisable, retour sans motif ; [US2] WebGL absent, module en échec, plus de 3 s, départ avant chargement, mouvement réduit
- [x] T002 [US1] `app/composables/useExperience.ts` : `onReady` après le premier rendu
- [x] T003 [US1] [US2] `app/components/experience/ExperienceCanvas.vue` : attente, motif, fondu, repères, erreurs, nettoyage

## Phase 2: US3 lisibilité (FR-009)
- [x] T004 [P] [US3] `app/components/experience/SectionBlock.vue` : voile du titre et de l'accroche ; captures avant/après, contraste

## Phase 3: Clôture
- [x] T005 Mesures avant/après (LCP, CLS, JS initial ; cache froid et chaud ; réseau et processeur ralentis ; deux thèmes)
- [ ] T006 README, `docs/delivery/`, toutes les suites, quatre tailles, converge, revue de code

**Dépendances** : T001 → T002 → T003 → T005. T004 indépendante. MVP : phase 1.
