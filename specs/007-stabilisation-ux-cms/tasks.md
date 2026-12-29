# Tasks: Stabilisation

Chaque US : test qui échoue, correction, vérification navigateur, commit.

## Phase 1: Préparation
- [x] T001 État initial et captures dans `specs/007-stabilisation-ux-cms/baseline/`

## Phase 2: US1 schéma
- [x] T002 [US1] `test/method.spec.ts` : avant, sur et après chaque seuil, sens inverse compris
- [x] T003 [US1] `app/utils/method.ts` (`methodState`) et `MethodSection.vue` à 6 temps
- [x] T004 [US1] Réécrire l'e2e « cinq temps » ; noter le remplacement dans 005 FR-001

## Phase 3: US2 Stack
- [x] T005 [US2] Réécrire les 2 e2e Stack : survol, clic, focus, tap, une seule carte
- [x] T006 [US2] `StackList.vue` : index actif unique ; retirer `with` et son test ; noter dans 005 US3

## Phase 4: US3 Journal
- [x] T007 [US3] `e2e/journal.spec.ts` avec fausse API : clic, actualisation, 404, 502, 503, 504, CMS coupé
- [x] T008 [US3] `useArticle.ts` et pages articles ; `error.vue` pour 502/503/504 ; supprimer `useCmsContent.ts`

## Phase 5: US4 H1
- [x] T009 [US4] e2e : un seul H1, hiérarchie ; prop de niveau dans `SectionBlock.vue`

## Phase 6: US5 menu en fin de page
- [x] T010 [US5] Reproduire, relever les mesures, noter la cause dans `research.md` (R5)
- [x] T011 [US5] Corriger la cause ; 30 passages de suite, avec et sans WebGL

## Phase 7: US6 mobile
- [x] T012 [US6] Contrastes mesurés avant ; voile local ; mesure après, 2 thèmes, 360 à 760 px

- [x] T012b Lien « L'essentiel en 30 secondes » : même style que les autres liens du hero (`.link-2` global)

## Phase 8: US7 contenus
- [x] T013 [US7] Tests PHPUnit : import additif, simulation, contenu invalide, restauration, seed de production
- [x] T014 [US7] Migration, modèle, sauvegarde à l'enregistrement, commande, restauration Filament
- [x] T015 [US7] `DatabaseSeeder` sans démonstration en production ; `backend/README.md`

## Phase 9: Clôture
- [ ] T016 Toutes les suites, captures après, mesures, revues code et sécurité, rapport

## Phase 10: Convergence
- [x] T017 Rendre opaques sous 760 px les cartes laissant voir les particules derrière leurs libellés per US6/SC-004 (partial)
- [x] T018 Vérifier à l'écran les libellés du schéma Méthode sous le seuil et corriger s'ils sont réellement illisibles per SC-004 (partial) : lisibles à l’écran, artefacts de mesure
