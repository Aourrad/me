# Tasks: Demandes de projets

Chaque US : test qui échoue, code, vérification, commit.

## Phase 1: Socle
- [x] T001 Migrations, modèles, `ProjectRequestStatus`, `config/contact.php`, options amorcées

## Phase 2: US1 présenter son projet
- [x] T002 [US1] `backend/tests/Feature/ProjectRequestApiTest.php` : 201, 200 (rejeu), 422, piège, 429 (IP), 503, fermeture en production, aucune donnée dans les journaux
- [x] T003 [US1] `ProjectRequestController`, `StoreProjectRequest`, routes, limiteur, rapport d'exception réduit
- [x] T004 [P] [US1] `test/projectRequest.spec.ts` puis `shared/projectRequest.ts` : garde, validation par étape, étape d'une erreur serveur
- [x] T005 [US1] `e2e/contact.spec.ts` : parcours, retour, récapitulatif, présélection, double clic, erreurs, fermé, sans script, clavier, 360×640, 2 thèmes, aucune saisie vers Umami
- [x] T006 [US1] `useContactForm.ts`, `ProjectForm.vue`, `pages/contact.vue`
- [x] T007 [US1] `mentions-legales.vue`, `confidentialite.vue`, liens du pied de page, plan du site
- [x] T008 [US1] IP réelle sur l'edge (`realip.conf.template`), corps limité à 64 Ko ; vérifier avec un nginx jetable

## Phase 3: US2 traiter
- [x] T009 [US2] `ProjectRequestAdminTest.php` : accès, recherche, filtres, statut, note, archivage, suppression, export et formules
- [x] T010 [US2] `ProjectRequestResource`, `ProjectRequestOptionResource`, `ProjectRequestCsv`

## Phase 4: US3 être prévenu
- [x] T011 [US3] `ProjectRequestMailTest.php` : envoi, aucun texte saisi dans l'accusé, panne SMTP, SMTP absent, pas de doublon
- [x] T012 [US3] `SendProjectRequestMails` ; services `worker`, `scheduler`, `mail` (développement) dans Compose

## Phase 5: US4 synthèse
- [x] T013 [US4] Widgets et test des calculs

## Phase 6: Exploitation
- [x] T014 Purge planifiée et test des statuts exclus et des réglages invalides
- [x] T015 `make prod-backup`, `backend/README.md`, `README.md`

## Phase 7: Corrections des revues
- [x] T017 Purge : garder une demande acceptée puis archivée ; heure de Paris ; filtres sur les libellés des demandes
- [x] T018 Formulaire : nouvel identifiant si le contenu change, fonctionnement hors HTTPS, « Modifier » bloqué pendant l'envoi
- [x] T019 E-mails : plafonds d'accusés, délai SMTP, cause affichée ; limite par e-mail retirée de la route
- [x] T020 API et edge : JSON exigé, liste de prestations bornée, téléphone, 64 Ko avec barre finale, `EDGE_TRUSTED_PROXY` obligatoire
- [x] T021 Admin : recherche hors de l'URL, export entre guillemets et tracé
- [x] T022 Second passage : type JSON exact, `email:strict`, clé d'accusé normalisée pour Gmail

## Phase 8: Clôture
- [x] T016 Toutes les suites, parcours en navigateur sur la pile réelle (Laravel + Nuxt + Mailpit), analyze, converge, revues
