# Feature Specification: Réalisations et études de cas

**Feature Branch**: `012-project-case-studies` · **Created**: 2026-12-29 · **Status**: Clarifiée le 2026-12-30

**Input**: mission ÉPURE V3, section 10.

## User Scenarios & Testing *(mandatory)*
1. **US1 (P1)** Les fiches actuelles restent le premier niveau et mènent à `/projets/[slug]`.
2. **US2 (P1)** Page : contexte, problème, public, mon rôle, contraintes, solution, architecture, décisions, technologies, difficultés, résultats vérifiables, enseignements, perspectives, services liés ; lecture simple puis technique.
3. **US3 (P2)** « J'ai un projet similaire » ouvre le formulaire avec la catégorie.
4. **US4 (P2)** Administration dans Filament ; brouillons invisibles.

## Requirements *(mandatory)*
- **FR-001**: Aucun client ni métrique inventés ; anonymisation validée avant publication.
- **FR-002**: Lien entre fiche et étude par `slug`, sans double saisie.
- **FR-003**: Une rubrique vide n'est pas affichée.
- **FR-004**: `app/utils/cardLink.ts` continue de ne rendre cliquable qu'une destination existante.

## Success Criteria *(mandatory)*
Chaque étude publiée est au plan du site et mène au formulaire.

## Clarifications
### Session 2026-12-30
- Q : quelles études publier au départ ? → R (utilisateur) : **ÉPURE seule**. Identité centralisée, industrialisation DevOps et
  assistant documentaire en brouillons, limités aux faits déjà publics sur l'accueil. PEO n'est pas créé (aucun contenu).
- Hypothèse : une étude publiée sans carte sur l'accueil doit rester accessible. Une liste « Études de cas » suit donc les cartes.
- Hypothèse : le lien d'une carte (`href`) porte l'adresse `/projets/<slug>` ; il n'apparaît que si l'étude est publiée.
- Hypothèse : la catégorie du formulaire est la première prestation liée, sans champ de plus.
- Hypothèse : publier demande une confirmation explicite (droit de montrer, aucun nom de client), pas un simple interrupteur.

## Reste à fournir
Compléments des trois brouillons et droit de les montrer ; contenu du projet PEO.
