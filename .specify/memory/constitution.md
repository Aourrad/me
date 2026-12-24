<!--
Sync Impact Report : 1.1.0 → 2.0.0 (2026-12-23)
- Principe IV redéfini : la dégradation par coupure du bloom puis des neurones (sans effet, les deux
  sont éteints) devient des paliers de résolution. Approuvé par l'utilisateur (specs/002, D1).
- À suivre : CLAUDE.md mis à jour ; README.md et HANDOFF.md en T032.
-->
# Constitution ÉPURE Studio

## Core Principles

### I. SSR et contenu dans le DOM

- Le SSR Nuxt reste activé. Tout texte de section (titres, leads, items, CTA) DOIT être rendu
  dans le HTML serveur.
- Aucun contenu textuel ne DOIT vivre uniquement dans le canvas WebGL.
- Chaque page DOIT exposer titre, description et métadonnées SEO issues du contenu (CMS ou repli).

Raison : le site est une vitrine ; le référencement et la lisibilité sans JavaScript sont
non négociables.

### II. Moteur WebGL isolé et client-only

- `three`, `lenis` et `atropos` (et toute lib touchant `window`) DOIVENT être importés ou
  instanciés uniquement dans `onMounted` ou sous `<ClientOnly>`, jamais au top-level d'un
  composant rendu en SSR.
- `app/composables/useExperience.ts` reste pur : aucune dépendance Vue, Lenis ou SplitType.
  Il reçoit `getProgress()` et une position souris, et expose `dispose()`.
- Tout montage du moteur DOIT appeler `dispose()` au démontage.
- Le bloom reste fait maison ; la lib `postprocessing` est interdite (incompatible three r0.171,
  casse le SSR).

Raison : garder le moteur testable, remplaçable et sans fuite mémoire, et le SSR intact.

### III. Accessibilité et mouvement réduit

- Le chemin `prefers-reduced-motion` DOIT rester fonctionnel : scroll natif, titres statiques,
  pas de curseur custom.
- Les éléments interactifs DOIVENT être atteignables et utilisables au clavier, avec un focus
  visible.
- Contrastes et structure sémantique visent WCAG 2.2 AA, dans les thèmes clair et sombre.

Raison : l'expérience immersive ne doit exclure personne.

### IV. Performance mesurée et dégradation

- `COUNT` (particules) et le nombre de nœuds neuronaux NE DOIVENT PAS augmenter sans mesure
  FPS avant/après consignée dans la feature.
- La dégradation automatique et réversible (FPS < 45 sur ~1,5 s : paliers de résolution de
  rendu, réseau neuronal coupé au deuxième palier s'il est actif) et la pause hors viewport
  DOIVENT rester fonctionnelles.
- Les écouteurs de scroll passent par la boucle partagée (`scrollScenes.ts`) plutôt que par des
  listeners par composant.

Raison : le WebGL tourne sur des appareils modestes ; un gain visuel ne justifie pas une page
saccadée.

### V. Contenu modulaire piloté par le CMS

- Pages à blocs libres (articles, chemin générique `GET /api/v1/pages/{slug}`) : le contenu suit
  le contrat de blocs typés du README, et chaque type de bloc DOIT correspondre à un composant
  dédié, rendu via `BlockRenderer`.
- Pages à structure fixe (la home) : l'ordre, les ids et les réglages liés aux sections restent
  dans le code ; seul le contenu vient du CMS, via un contrat indexé par id de section. Ce contrat
  DOIT être validé par une garde partagée dans `shared/` et décrit par des fixtures valides et
  invalides testées des deux côtés.
- Le contenu de repli DOIT permettre de développer le front sans backend.
- Toute évolution d'un contrat DOIT être reflétée des deux côtés (Laravel `backend/` et types
  `shared/`) dans la même feature.

Raison : le CMS Laravel/Filament doit pouvoir piloter le contenu sans toucher au code front, sans
pouvoir casser une structure couplée au WebGL.

### VI. Tests et sécurité par conception

- Toute logique non triviale (scroll, storyline, mapping de blocs, API) DOIT avoir un test
  Vitest ; les parcours critiques (scroll, navigation, reduced-motion) un test Playwright.
- `npm run typecheck` et `npm test` DOIVENT passer avant toute fusion dans `main`.
- Toute donnée venant du CMS ou d'un utilisateur est non fiable : validation aux frontières,
  pas de `v-html` sur du contenu non assaini, aucun secret dans le bundle client ni dans le dépôt.

Raison : la page est publique et branchée sur un back-office ; les régressions et les
injections doivent être bloquées avant la prod.

## Contraintes techniques et direction artistique

- Stack : Nuxt 4 (structure `app/`, avec `server/`, `public/`, `shared/` à la racine), Vue 3,
  Tailwind, Three.js r0.171, Lenis, SplitType, Atropos ; backend Laravel + Filament.
- Zéro `border-radius` sur les cadres. Exception unique : le chanfrein 45° du CTA primaire
  (`clip-path`).
- Couleurs et espacements passent par les variables CSS (`main.css`) ou la config Tailwind ;
  pas de hex en dur dans les composants hors cas existants. Les largeurs de section utilisent
  le token partagé de gouttière.
- Aucune nouvelle dépendance pour quelques lignes de code.

## Flux de développement

- Feature non triviale : Spec Kit `specify → clarify → plan → tasks → analyze → implement →
  converge`, en partant au besoin d'un design existant dans `docs/designs/`.
  Bug fix ou petite tâche : hors Spec Kit.
- Spec Kit est la source de vérité. Chaque revue (code, sécurité, analyze, converge)
  est transcrite dans `specs/<feature>/reviews/AAAA-MM-JJ-<type>.md` ; toute correction en
  découlant devient une tâche de `tasks.md` avant implémentation.
- Une branche par feature, fusion dans `main` en `--no-ff` après vérifications vertes.
- Messages de commit en français, style Conventional Commits.

## Governance

- Cette constitution prime sur les autres pratiques du projet ; `CLAUDE.md` en est le guide
  d'exécution courant et ne doit pas la contredire.
- Amendement : proposition écrite, approbation de l'utilisateur, mise à jour de ce fichier
  avec incrément de version et Sync Impact Report.
- Versionnement sémantique : MAJOR pour retrait ou redéfinition d'un principe, MINOR pour
  ajout ou extension notable, PATCH pour clarification.
- `/speckit-plan` et `/speckit-analyze` DOIVENT vérifier la conformité à chaque principe ;
  toute dérogation est justifiée dans le plan (section complexité).

**Version**: 2.0.0 | **Ratified**: 2026-12-17 | **Last Amended**: 2026-12-23
