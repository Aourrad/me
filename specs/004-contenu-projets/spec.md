# Feature Specification: Contenu et projets

**Feature Branch**: `004-contenu-projets`

**Created**: 2026-12-29

**Status**: Approuvée (plan du lot validé par le propriétaire le 2026-12-29 ; textes à relire avant fusion)

**Input**: lot 004 du plan « enrichir ÉPURE en trois lots » (points 1, 2, 3, 8 et 11).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Comprendre un projet en détail (Priority: P1)

Un recruteur active une carte projet : elle se transforme en fiche plein écran (problème, décision,
résultat, outils, schéma animé). Il passe d'un projet à l'autre comme dans un carrousel, puis
revient exactement où il était.

**Independent Test**: ouvrir chaque carte à la souris, au clavier et au doigt, naviguer, fermer.

**Acceptance Scenarios**:

1. **Given** une carte avec fiche, **When** elle est activée (clic, Entrée, Espace, toucher), **Then** la fiche de ce projet s'ouvre et le focus y est.
2. **Given** une fiche ouverte, **When** le visiteur utilise précédent / suivant, les flèches ou le balayage, **Then** le projet voisin s'affiche et le compteur « n / total » suit.
3. **Given** une fiche ouverte, **When** le visiteur ferme (bouton, Échap, clic hors fiche), **Then** la page n'a pas défilé et le focus revient sur la carte du projet affiché.
4. **Given** une carte lancée à la souris, **When** elle est relâchée, **Then** aucune fiche ne s'ouvre.
5. **Given** une carte sans fiche ni destination, **Then** elle reste en lecture seule.
6. **Given** la page servie sans script, **Then** le texte de chaque fiche est dans le HTML et lisible.

---

### User Story 2 - Voir l'expérience et les compétences (Priority: P1)

Dans « À propos », le visiteur lit ce qu'Amirouche sait faire, depuis quand et avec quoi, réparti en
quatre domaines, puis peut consulter le parcours.

**Independent Test**: lire la section à 360 px et 1440 px sans ouvrir d'autre page.

**Acceptance Scenarios**:

1. **Given** l'accueil, **Then** « À propos » présente quatre domaines : interfaces et API, identité, déploiement, IA documentaire.
2. **Given** la section, **Then** l'expérience de management tient en une phrase et le lien vers `/parcours` reste.

---

### User Story 3 - Arriver au début de la Méthode (Priority: P2)

Un clic sur « Méthode » (menu, rail, clavier) défile en douceur et arrive sur la première étape.

**Independent Test**: depuis le haut, activer « Méthode » : étape 01 active, forme 3D en place.

**Acceptance Scenarios**:

1. **Given** n'importe quelle section, **When** « Méthode » est choisie, **Then** la page arrive au début de la section, étape 01.
2. **Given** le mouvement réduit, **Then** le saut est direct, au même endroit.

---

### User Story 4 - L'essentiel en 30 secondes (Priority: P2)

Depuis l'accueil, un bouton ouvre un résumé d'un écran : rôle, domaines, projets, contact.

**Independent Test**: ouvrir, lire, suivre un projet vers sa fiche, fermer.

**Acceptance Scenarios**:

1. **Given** le hero, **When** « L'essentiel en 30 secondes » est activé, **Then** le résumé s'ouvre et se ferme par bouton ou Échap.
2. **Given** le résumé, **When** un projet est choisi, **Then** sa fiche s'ouvre.

---

### User Story 5 - Réponses aux questions courantes (Priority: P3)

Avant le contact, le visiteur déplie les réponses à quatre ou cinq questions.

**Independent Test**: déplier chaque question au clavier, y compris sans script.

**Acceptance Scenarios**:

1. **Given** la fin de page, **Then** les questions apparaissent après la Stack et avant le contact, sans entrée de menu.
2. **Given** une question, **When** elle est activée, **Then** la réponse se déplie ; les réponses sont dans le HTML serveur.

### Edge Cases

- Contenu déjà en base sans les nouveaux champs : accueil valide ; domaines, fiches et FAQ simplement absents.
- Un seul projet : pas de boutons de carrousel.
- Fiche plus haute que l'écran : elle défile seule, la page reste immobile.
- Raccourcis clavier de la page (flèches, j, k, Échap) : sans effet tant qu'une fenêtre est ouverte.
- Navigateur sans transition de vue : apparition simple. Mouvement réduit : aucune animation.
- Passage de la largeur mobile à large avec une fenêtre ouverte : elle reste utilisable.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: « Méthode » DOIT amener au début de la section ; la forme 3D en grille DOIT y être posée.
- **FR-002**: « À propos » DOIT présenter l'expérience et quatre domaines de compétences, éditables dans le back-office.
- **FR-003**: Chaque projet DOIT pouvoir porter une fiche éditable : problème, décision, résultat, outils, schéma parmi trois (connexion unique, livraison, recherche documentaire).
- **FR-004**: Une carte avec fiche DOIT ouvrir une fenêtre modale : focus contenu, Échap, retour du focus, arrière-plan immobile.
- **FR-005**: La fenêtre DOIT permettre de passer d'un projet à l'autre (boutons, clavier, balayage) avec un compteur.
- **FR-006**: Le lien d'un projet, s'il mène à une destination existante, DOIT apparaître dans sa fiche.
- **FR-007**: Le hero DOIT proposer le résumé « L'essentiel en 30 secondes », construit à partir du contenu existant.
- **FR-008**: Une FAQ de 4 à 5 questions, éditable, DOIT suivre la Stack, hors menu.
- **FR-009**: Les textes DOIVENT commencer par une phrase compréhensible sans jargon ; le terme technique vient ensuite.
- **FR-010**: Aucun chiffre, client ni résultat non présent dans le dépôt ne DOIT être écrit.
- **FR-011**: Tout nouveau champ DOIT être facultatif et validé à l'identique par le site et le back-office ; aucun contenu en base n'est réécrit.
- **FR-012**: Un guide de saisie des nouveaux champs DOIT être livré.
- **FR-013**: Aucune dépendance ajoutée ; scène 3D, chorégraphie et optimisations inchangées hors FR-001.

### Key Entities

- **Domaine de compétence**: titre, description, outils.
- **Fiche projet**: problème, décision, résultat, outils, schéma facultatif ; rattachée à un projet.
- **Question fréquente**: question, réponse.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Les trois fiches sont atteintes et fermées au clavier seul, focus revenu sur la carte.
- **SC-002**: Aucun débordement horizontal ni texte coupé à 360×640, 390×844, 1280×720 et 1440×900, deux thèmes.
- **SC-003**: Tout le texte nouveau est dans le HTML serveur.
- **SC-004**: CLS < 0,1, aucune erreur console, code de l'accueil au plus +5 % (compressé).
- **SC-005**: Les contenus actuels (sans nouveaux champs) restent acceptés, côté site et back-office.

## Assumptions

- Les fiches sont des brouillons tirés des faits du dépôt ; le propriétaire les relit avant publication.
- Sans résultat chiffré connu, « Résultat » décrit ce qui est en place ; les manques sont listés dans le bilan.
- Pas d'URL propre par projet dans ce lot.
- Scènes Méthode / IA, outils, transition vers le contact : lot 005. SEO et performance : lot 006.
