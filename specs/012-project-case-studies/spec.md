# Feature Specification: Réalisations et études de cas

**Feature Branch**: `012-project-case-studies` · **Created**: 2026-12-29 · **Status**: Brouillon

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

## À obtenir
Contenus (identité centralisée, industrialisation DevOps, assistant documentaire, ÉPURE, PEO) et droit de les montrer.
