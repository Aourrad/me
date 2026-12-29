# Feature Specification: Services et accompagnement numérique

**Feature Branch**: `009-digital-services` · **Created**: 2026-12-29 · **Status**: Brouillon

**Input**: mission ÉPURE V3, section 7. Catalogue : `docs/product/services-catalog.md`.

## User Scenarios & Testing *(mandatory)*
1. **US1 (P1)** Un aperçu des services est intégré à la section À propos, sans scène épinglée de plus.
2. **US2 (P1)** `/services` présente les domaines ; `/services/[slug]` détaille besoin, prestations, déroulé, coûts récurrents, appel à l'action présélectionnant la catégorie.
3. **US3 (P2)** Services, FAQ et métadonnées se gèrent dans Filament ; une fiche non publiée donne 404 et sort du plan du site.
4. **US4 (P3)** Galerie de concepts graphiques originaux, marqués « Concept ».

## Requirements *(mandatory)*
- **FR-001**: Texte rendu au serveur, métadonnées, données structurées et fil d'Ariane par page.
- **FR-002**: Aucune page publiée sans texte substantiel propre (pas de duplication).
- **FR-003**: Contenu embarqué de secours.
- **FR-004**: Aucun tarif ni référence non validés.
- **FR-005**: Gabarit sobre dans la direction artistique ; pas d'accumulation de cartes.

## Success Criteria *(mandatory)*
Chaque page publiée est atteignable en deux clics, présente au plan du site et mène au formulaire.

## À obtenir
Liste des prestations réellement proposées.
