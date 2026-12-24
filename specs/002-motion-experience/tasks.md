# Tasks: ÉPURE Motion Experience V2

**Input**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md), [motion-design-system.md](motion-design-system.md), [performance-budget.md](performance-budget.md)
**Tests**: inclus (constitution VI). Un test qui prouve un défaut est écrit rouge avant la correction.
Chaque phase finit avec `npm run typecheck && npm test && npm run build && npm run test:e2e` verts. Aucun push sans accord.
Complexité : S / M / L. Ordre strict entre phases ; [P] = parallélisable dans la phase.

## Phase 1 : Setup — filet et mesure (S)

- [X] T001 Créer la branche `002-motion-experience` depuis `main` et commiter le cadrage (specs/002, design, constitution, CLAUDE.md ; sans `.serena/`)
- [X] T002 [P] Créer e2e/perf.mjs (3 passes, médiane, première page jetée ; LCP, CLS, INP labo, img/s, layouts, rAF, renderer GPU) à partir du protocole de performance-budget.md
- [X] T003 [P] Créer e2e/motion.spec.ts : aucune erreur console à 360×640, 390×844, 768×1024, 1440×900, 1920×1080
- [X] T004 Refaire l'état initial et tracer H1 (layouts au repos) et H2 (`backdrop-filter`) ; compléter performance-budget.md
- [ ] T034 (sans objet : cause non confirmée, voir performance-budget.md) (si T004 confirme une cause) Corriger la cause de la cadence basse, re-mesurer et consigner avant T022

## Phase 2 : Fondation — CLS et rendu serveur (P0, S, bloque les stories)

- [X] T005 Tests rouges dans e2e/motion.spec.ts : CLS < 0,1 ; sans JS, titre du hero à l'écran, étapes de Méthode et footer visibles
- [X] T006 Ajouter le conteneur `.gl-layer` rendu au SSR dans app/pages/index.vue et adapter app/components/experience/ExperienceCanvas.vue
- [X] T007 Animer en translation seule un titre déjà visible au montage (app/components/experience/SectionBlock.vue)
- [X] T008 [P] Chemin `scripting: none` dans app/components/home/MethodSection.vue et app/components/experience/SiteFooter.vue

## Phase 3 : US1 — défilement fluide et identique (P0, M) 🎯 MVP

**Test indépendant** : même parcours à 30 et 144 img/s, même état aux mêmes instants.

- [X] T009 [US1] Tests rouges test/motion.spec.ts : `damp()` à 30/60/90/120/144 img/s, `jumpDuration()` et ses bornes, 95 % < 450 ms
- [X] T010 [US1] Créer app/utils/motion.ts (jetons, `damp()`, `jumpDuration()`)
- [X] T011 [US1] app/composables/useExperience.ts : amortissements en temps (progression, climat, pointeur, décalage), rotation en rad/s, caméra sans second lissage, temps cumulé borné, amplitudes (pointeur 1,2, épaule 0,08, roll 0), étoiles à 0,2×
- [X] T012 [US1] Tests rouges e2e/motion.spec.ts : double « suivant », interruption molette et Page suivante, inversion rapide, navigation rapide entre sections, section déjà affichée, dernière section, onglet masqué puis visible
- [X] T013 [US1] app/pages/index.vue : Lenis `lerp 0.15`, `wheelMultiplier 0.9`, sauts par `jumpDuration()`, cible cumulée, arrêt sur touche native, hauteur de page mise en cache
- [X] T014 [US1] Retour d'article sans rejouer les formes (useExperience.ts, ExperienceCanvas.vue), avec test e2e
- [X] T015 [P] [US1] app/components/experience/CustomCursor.vue : amortissements en temps, boucle arrêtée au repos, coordonnées au survol seulement

## Phase 4 : US2 — narration à cinq formes (P1, L)

**Test indépendant** : captures de chaque section à l'arrêt, identiques par le haut et par le bas.

- [X] T016 [US2] Jetons CSS dans app/assets/css/main.css et test d'égalité avec app/utils/motion.ts
- [X] T017 [US2] Tests rouges test/storyline.spec.ts et test/morph.spec.ts : table STORY à 5 formes (et variante mobile), générateur constellations
- [X] T018 [US2] Générateur de constellations dans app/composables/morph.ts ; 5e état, shader et 5 clés caméra dans useExperience.ts ; table et variante mobile dans app/composables/storyline.ts ; recaler le virage chaud sur 5 formes
- [X] T019 [US2] Reveals par lignes, seuils `s` du design system via scrollScenes.ts, sortie par le haut et par le bas, recoupe au resize, lift des titres supprimé, test e2e (rotation, titre sur 4 lignes) (SectionBlock.vue, MethodSection.vue)
- [X] T035 [US2] Entrées des contenus : cartes en cascade 75 ms, titre puis schéma (IA), panneau puis lignes (Stack) (ProjectCards.vue, AiOrchestra.vue, StackList.vue)
- [X] T020 [US2] Extinction au pied et atténuation mobile par l'opacité de `.gl-layer` (app/pages/index.vue)
- [X] T021 [US2] Lisibilité : aucune particule de C dans la zone du titre Projets à 1440×900 ; captures aux 5 résolutions ; même progression, caméra et décalage à position égale, par le haut et par le bas
- [X] T022 [US2] (A-1, séparable, en dernier) `setLinks` et réseau neuronal en section IA, ordinateur seul, thèmes clair et sombre ; ressort amorti critique et courbe sans dépassement, liens statiques sans impulsion en mouvement réduit ; conservé seulement si SC-002 tient, sinon retiré

## Phase 5 : US3 — interface cohérente et calme (P1, M)

- [X] T023 [US3] Tests rouges e2e/motion.spec.ts : menu mobile au clavier, une transition par navigation, changement de thème (y compris en plein morph)
- [X] T024 [P] [US3] Cartes : 4°, 1,035, amortissement critique, au focus clavier zoom 1,035, bordure et flèche, sans inclinaison (app/components/home/ProjectCards.vue)
- [X] T025 [US3] Menu mobile : `inert`, piège de focus, scroll bloqué, Échap (app/pages/index.vue)
- [X] T026 [P] [US3] Au repos : grain figé, scan joué une fois, blink supprimé, wordmark immobile après son entrée, un seul mouvement explicatif par section (pulse ou `orcPulse`) ; autoplay IA suspendu au survol et au focus (MethodSection.vue, SiteFooter.vue, GrainOverlay.vue, AiOrchestra.vue)
- [X] T027 [P] [US3] Une seule transition de page (app/plugins/page-transition.client.ts) et thème en 0,4 s (main.css, useExperience.ts)

## Phase 6 : US4 — accessible et robuste (P2, M)

- [X] T028 [US4] Tests rouges e2e/motion.spec.ts : sans WebGL, contexte WebGL perdu puis restauré, préférence changée à chaud, scène immobile hors scroll en mouvement réduit, 10 allers-retours sans accumulation
- [X] T029 [US4] app/composables/useReducedMotion.ts ; scène sans dérive, rotation, parallaxe ni lissage ; remontage par `:key` ; Lenis créé/détruit ; lecteurs de la préférence : SectionBlock, CustomCursor, ProjectCards, MethodSection, AiOrchestra, aimants d'index.vue ; inventaire des transitions CSS sans variante réduite (dont `.nav a`)
- [X] T030 [US4] WebGL absent ou perdu, `forceContextLoss()` au `dispose()`, taille et densité relues au resize (useExperience.ts, ExperienceCanvas.vue)
- [X] T036 [US4] Test Vitest rouge test/quality.spec.ts : décision de palier en fonction pure (seuils, hystérésis, remontée, palier sans effet annulé)
- [X] T031 [US4] (D1, approuvée le 2026-12-23) paliers de qualité par résolution ×1 / ×0,75 / ×0,5 (réseau coupé au deuxième, palier sans effet annulé) via la fonction pure dans app/utils/motion.ts, taille du tampon vérifiée, dans useExperience.ts (constitution 2.0.0)

## Phase 7 : Clôture (S)

- [X] T037 Contrastes WCAG des textes atténués dans les deux thèmes, mesurés et corrigés (main.css)
- [X] T032 [P] Mettre à jour README.md, HANDOFF.md et les commentaires périmés (C13, C18)
- [ ] T033 Mesures avant/après dans performance-budget.md (JS ≤ +5 % gzip) ; essais manuels sur téléphone réel et écran 120 Hz (mesures faites ; essais manuels restants, à faire par l’utilisateur)

## Dépendances et livraison

1 → 2 → US1 → US2 → US3 → US4 → clôture. Ordre strict (US2 et US3 modifient les mêmes fichiers). Phases 1 à 7 ici = phases 0 à 5 + clôture du plan (US1 à US4 : P0, P1, P1, P2). MVP = phases 1 à 3, livrables seules.

## Phase 8: Convergence

- [X] T038 CRITICAL Ne plus masquer les contenus `[data-enter]` encore à l'écran quand seul le titre sort par le haut (cartes Projets, schéma IA ; mobile et ordinateur), avec test e2e rouge à 390×844 et 1440×900 (app/components/experience/SectionBlock.vue) per US2/AC3, FR-013 (contradicts)
- [X] T039 CRITICAL Menu mobile en thème clair : contraste AA des liens inactifs et actif sur le fond du volet, avec test (app/pages/index.vue) per Constitution III, T037 (contradicts)
- [X] T040 Libérer le contexte WebGL jetable du test de support à chaque montage et compter les contextes actifs dans le test des dix allers-retours (app/components/experience/ExperienceCanvas.vue, e2e/motion.spec.ts) per US4/AC4 (partial)
- [X] T041 Révéler le titre de Méthode par lignes comme les autres titres, sortie et recoupe comprises (app/components/home/MethodSection.vue) per FR-006, T019 (missing)
- [X] T042 Aligner sur le design system le retour des cartes (0,65 s), le menu mobile (0,4 s) et le repli `pageTransition` (0,4 s), et brancher sur les jetons les valeurs qu'ils ont déjà (tilt, zoom, cascade 75 ms, courbe out) (ProjectCards.vue, SectionBlock.vue, index.vue, main.css) per FR-005 (partial)
- [X] T043 Test e2e sous cadence bridée : le palier descend puis remonte et la taille du tampon change (e2e/motion.spec.ts) per plan: validation phase 5, T031 (missing)
- [X] T044 Corriger les commentaires qui décrivent l'ancien mouvement : rebond, easeOutBack, dégradation FPS, flottement du wordmark, scintillement du grain, moteur « jamais recréé » (useScrollProgress.ts, ProjectCards.vue, useExperience.ts, SiteFooter.vue, GrainOverlay.vue) per T032 (partial)

## Phase 9 : Revue de code (2026-12-24)

- [X] T045 Palier sans effet : couper le réseau neuronal au lieu de le garder pour toujours (app/utils/motion.ts, useExperience.ts, test/quality.spec.ts) per FR-012
- [X] T046 Pied de page visible même si le JavaScript ne démarre jamais (SiteFooter.vue, e2e)
- [X] T047 Changement de préférence à chaud : la position de défilement est conservée (e2e, app.vue si nécessaire)

## Phase 10 : CI de la PR (2026-12-24)

- [X] T048 Mouvement réduit : le filet CSS global ne crée plus de transition différée (pied de page inatteignable dans `e2e/home.spec.ts`) (app/assets/css/main.css)
