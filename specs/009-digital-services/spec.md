# Feature Specification: Services et accompagnement numérique

**Feature Branch**: `009-digital-services` · **Created**: 2026-12-29 · **Status**: Clarifiée le 2026-12-30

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

## Clarifications
### Session 2026-12-30
- Q : quelles prestations publier ? → R : cinq (`creation-site-internet`, `application-web`, `architecture-conseil`,
  `infrastructure-hebergement`, `accompagnement-numerique`). `e-commerce`, `application-mobile` et `identite-visuelle` sont
  rédigées en brouillon dans l'admin, invisibles, publiables en un clic.

Tranché par le dépôt :
- US4 (galerie de concepts) dépend de l'identité visuelle, restée en brouillon : reportée, à reprendre quand cette fiche sera publiée.
- Panne de l'API : la version embarquée s'affiche (FR-003). Une fiche inconnue de l'embarqué répond alors 503, jamais 404.
- Fiche dépubliée : 404, absente de la liste, de l'accueil et du plan du site.
- « Découvrir mes services » et l'entrée Services du menu, reportés par le lot 008 (FR-006), arrivent ici.
- L'intelligence artificielle reste au lot 010 : aucune fiche ne la présente.
- Le formulaire propose toujours les huit prestations : ce sont des choix d'expression du besoin, réglables dans l'admin.
