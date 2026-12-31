# Tasks: Demandes fiables, antispam et disponibilité du CMS

014A = US1 et US2 ; 014B = US3 et US4. Les deux parties sont indépendantes. Chaque US : test, code, vérification, commit.

## Phase 1: Référence
- [x] T001 Suites initiales consignées dans `docs/delivery/TEST-RESULTS.md`

## Phase 2: US1 aucune demande perdue (FR-001 à FR-004)
- [x] T002 [US1] Tests puis code dans `backend/app/Http/Controllers/Api/ProjectRequestController.php` et `StoreProjectRequest.php` : envoi rapide enregistré, champ piège refusé (422 `blocked`), dix envois = une ligne et une notification
- [x] T003 [US1] `app/components/contact/ProjectForm.vue` : refus du piège expliqué, champ vidé, nouvel essai possible ; `e2e/contact.spec.ts`

## Phase 3: US2 vérification (FR-005 à FR-011)
- [x] T004 [US2] `backend/app/Support/Turnstile.php` et `backend/config/contact.php` : succès, domaine, action, délai de 5 s, clés de test ; tests avec double HTTP de chaque cas, et journaux sans jeton, secret ni saisie
- [x] T005 [US2] Contrat `protection`, fermeture si mal configuré, cause dans `ListProjectRequests.php` ; tests
- [x] T006 [US2] `shared/projectRequest.ts`, `app/components/contact/TurnstileCheck.vue`, `ProjectForm.vue`, `contact.vue` : script à la relecture seulement, renouvellement, Réessayer ; e2e avec script et API locaux
- [x] T007 [P] [US2] `confidentialite.vue` et sa version, `nuxt.config.ts`, `docker-compose.prod.yml`, `backend/README.md`

## Phase 4: US3 dépublications (FR-012 à FR-014)
- [x] T008 [US3] `shared/cmsList.ts` : aucune copie quand un CMS est configuré ; `test/services.spec.ts`, `test/caseStudies.spec.ts`
- [x] T009 [US3] `server/routes/sitemap.xml.ts` 503 si incertain ; `app/pages/services/index.vue` message et 503 ; e2e dépublier puis panne puis retour

## Phase 5: US4 délais (FR-015)
- [x] T010 [US4] Lectures lancées ensemble : `app/app.vue`, `app/pages/index.vue`, `app/composables/useHomeContent.ts` ; e2e : API bloquée sous 2 s, un appel par ressource, API lente mais correcte servie

## Phase 6: Clôture
- [x] T011 README, `docs/delivery/`, toutes les suites, converge, revues de code et de sécurité

**Dépendances** : T002 → T004 → T005 → T006 ; T008 → T009 ; T010 après T008. T007 en parallèle de T006. MVP : US1.
