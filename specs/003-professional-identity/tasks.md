# Tasks: Identité professionnelle

**Input**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md), [contracts/ui.md](contracts/ui.md), [quickstart.md](quickstart.md)
**Textes** : [design 003](../../docs/designs/003-professional-identity.md), à l'identique (seul écart : espace insécable avant « ? »).
**Tests** : inclus (constitution VI), écrits rouges avant le code. Aucun push.

## Phase 1 : Setup

- [X] T001 Lancer `npm run typecheck && npm test && npm run test:e2e` et les tests PHP (Docker) avant tout changement ; consigner dans specs/003-professional-identity/baseline.md
- [X] T002 [P] Faire les captures « avant » (360×640, 390×844, 1440×900 ; clair et sombre ; mouvement normal et réduit) dans specs/003-professional-identity/baseline/

## Phase 2 : Fondation — mise en page (bloque US1)

- [X] T003 Dans e2e/home.spec.ts, ajouter le test : aucun débordement horizontal et schéma de Méthode visible (360×640, 390×844, 1024×768, 1280×720, 1440×900), surtitre à 100 px au moins du haut à 1280×720, description Stack non coupée à 360×640 ; l'exécuter avec des textes longs injectés, il doit échouer
- [X] T004 [P] CSS seul dans app/components/home/MethodSection.vue : colonnes `minmax(0, 1fr)` ; sur écran bas, textes à 52ch, marge et écart `--f4` (research.md R6)
- [X] T005 [P] CSS seul dans app/components/home/StackList.vue : en mobile, description dans la bande basse réservée (R6)

**Checkpoint** : T003 vert, police et chorégraphie inchangées.

## Phase 3 : User Story 1 — Identité et textes (P1) 🎯 MVP

**Test indépendant** : le HTML brut de `/` porte les textes, le titre et la description du design.

- [X] T006 [US1] Dans e2e/home.spec.ts, assertions rouges sur le HTML brut : rôle, accroche, titres des sections, `<title>`, description, `addressRegion`, LinkedIn, absence de « Architecte logiciel » et de « Paris » hors coordonnées ; « Voir mes projets » est `.cta`, « Me contacter » reste un lien vers `#contact` ; le test existant du footer clique « Me contacter » par son nom
- [X] T007 [P] [US1] app/utils/profile.ts : `role`, `tagline`, `location` « Île-de-France », `linkedin` (design §1), nouveaux `seoTitle` et `seoDescription` ; `email` inchangé, `cv` vide
- [X] T008 [P] [US1] shared/home-content.json puis copie identique backend/database/data/home-content.json : textes §2 à §6 et footer ; `href` reste `#projets`, 3 étapes, 6 technologies (`k` ≤ 24, `d` ≤ 160), 5 nœuds `IA.01`–`IA.05`, centre `IA.00 · QUESTION`, `tags` ≤ 4 de 30 caractères
- [X] T009 [US1] app/pages/index.vue : SEO et Open Graph depuis `seoTitle`/`seoDescription`, `addressRegion` au lieu de `addressLocality`, échange des styles « Voir mes projets » (`.cta`, vers `#projets`) et « Me contacter » (`.link-2`, vers `#contact`) (D1)
- [X] T010 [US1] scripts/og-image.html : nouveau rôle et « Île-de-France » ; régénérer public/og-image.png avec scripts/og-image.mjs et la relire

## Phase 4 : User Story 3 — Cartes sans destination (P2)

**Test indépendant** : aucune carte embarquée n'est focusable ni marquée « Ouvrir ».

- [X] T011 [P] [US3] Écrire test/cardLink.spec.ts (rouge) : tous les cas du tableau de contracts/ui.md, dont `/#projets`, `https://`, route inconnue
- [X] T012 [US3] e2e : dans e2e/motion.spec.ts, le test clavier des cartes injecte un `href` valide ; nouveau test rouge de lecture seule (pas de `href`, `tabindex`, `data-cursor`, flèche, libellé « ouvrir » ni zoom) ; la cascade 0/0,075/0,15 reste vérifiée
- [X] T013 [US3] Créer app/utils/cardLink.ts : `isCardLink(href, exists)`
- [X] T014 [US3] app/components/home/ProjectCards.vue : `<a>` ou `<div class="card">` selon `isCardLink` avec `useRouter().resolve(...).matched` ; zoom, bordure et flèche réservés à `a.card` ; inclinaison, saisie/lancer, cascade conservés
- [X] T015 [US3] app/components/experience/CustomCursor.vue : cible par défaut `a.card` et `.atropos:has(a.card)`

## Phase 5 : User Story 2 — Parcours (P2)

**Test indépendant** : `/parcours` en direct, puis depuis l'accueil au clavier et retour.

- [X] T016 [US2] e2e/home.spec.ts, tests rouges : HTML brut de `/parcours` (un `h1`, 5 expériences dans un `<ol>`, formation, langues, titre et description de spec.md D7, aucun débordement horizontal) ; accès au clavier depuis À propos ; retour navigateur avec position restaurée et sans erreur console
- [X] T017 [US2] Créer app/pages/parcours.vue : données du design en constantes, barre et retour « ← ÉPURE » comme app/pages/articles/index.vue, sans Lenis ni WebGL, SEO propre ; « Deux périodes regroupées » affiché (D4) ; aucun niveau CECRL
- [X] T018 [US2] app/pages/index.vue : `NuxtLink` vers `/parcours` dans la section `about`, style `.link-2`, sans `data-enter`

## Phase 6 : User Story 4 — Back-office déjà rempli (P3)

- [X] T019 [US4] Sur une base locale remplie avec les anciens textes, suivre specs/003-professional-identity/guide-filament.md jusqu'à la comparaison finale sans écart, vérifier par `curl` de `/` CMS actif (`data-source="cms"`, nouveaux textes), essayer `/projets/identite` (carte en lecture seule) ; corriger le guide si besoin. Jamais sur une base en service

## Phase 7 : Finitions

- [X] T020 [P] README.md : page `/parcours`, règle des liens de cartes et ses limites (FR-009)
- [X] T021 Rejouer quickstart.md « Après » : toutes les vérifications, captures « après » de `/` et `/parcours` dans specs/003-professional-identity/after/ (mêmes formats et noms que baseline/, deux thèmes, deux modes de mouvement), `git diff main --stat` sans storyline.ts, motion.ts, useExperience.ts, homeContent.ts, HomeContentRules.php, package.json ; aucun PDF, téléphone ni adresse privée ; docs/designs/003-professional-identity.md hors commit sauf accord (D8)

## Dépendances

Ordre d'exécution : T001–T002 → T003–T005 → US3 (phase 4) → US1 (phase 3) ; US3 indépendante de US1 ; US2 : T018 après T009 (même fichier) ; US4 après US1 et US3 ; T020–T021 en dernier. e2e/home.spec.ts (T003, T006, T016) se modifie en série.

## Parallèle

T004/T005 ; T007/T008 ; T011 avec la phase 3.

## Stratégie

MVP : phases 1, 2, 4 et 3. Puis parcours, guide. Chaque phase finit vérifications vertes.

## Phase 8: Convergence

- [X] T022 Exécuter sur une base locale remplie, jamais en service, ce que le test Livewire de T019 n'a pas couvert : les deux commandes de sauvegarde de specs/003-professional-identity/guide-filament.md §1 (fichiers non vides, hors dépôt) et, si ce n'est pas déjà fait, `curl` de `/` CMS actif (`data-source="cms"`, nouveaux textes) et carte `/projets/identite` en lecture seule ; corriger le guide si besoin per FR-012, US3/AC3, T019 (partial)
- [X] T023 Ajouter `role="list"` au `<ol class="steps">` de app/pages/parcours.vue : avec `list-style: none`, Safari/VoiceOver n'annonce plus la liste per FR-008 (partial)

## Phase 9 : Revue de code

- [X] T024 [US3] Curseur sans `:has()` (Firefox < 121) : app/components/experience/CustomCursor.vue écarte un `.atropos` sans lien par script ; test rouge dans e2e/motion.spec.ts
- [X] T025 [US3] Clic souris sur une carte liée : app/components/home/ProjectCards.vue ne capture le pointeur qu'après le seuil de déplacement, lien non glissable ; tests rouges (clic navigue, lancer ne navigue pas)

## Phase 10 : Revue Copilot (PR #2)

- [X] T026 [US3] app/components/home/ProjectCards.vue : déplacements et relâchement écoutés sur `window`, le geste se termine hors de la carte ; test dans e2e/motion.spec.ts
- [X] T027 [US3] e2e/motion.spec.ts : le libellé « ouvrir » se vérifie sur `.cur-coord .act`

## Phase 11 : Tests instables en CI

- [X] T028 e2e/motion.spec.ts « cadence bridée » : le moteur décide en images, attente large et petit écran (reproduit sous Linux à 1 CPU)
- [X] T029 e2e/motion.spec.ts « CLS » : l'échec nomme les éléments déplacés ; 0,103 vu une fois en CI, non reproduit (cause inconnue)
