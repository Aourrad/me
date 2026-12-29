# Feature Specification: SEO et performance

**Feature Branch**: `006-seo-performance` · **Created**: 2026-12-29 · **Status**: Brouillon

**Input**: lot 006 du plan « enrichir ÉPURE en trois lots » (points 9 et 10). L'adresse publique du site
sera fournie plus tard, depuis l'administration.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Être trouvé par les moteurs de recherche (Priority: P1)

1. **Given** l'adresse saisie dans l'admin, **Then** les pages portent leur URL canonique sous cette adresse, sans redéploiement.
2. **Given** aucune adresse saisie, **Then** celle de la requête sert de repli.
3. **Given** un robot, **Then** il trouve un fichier robots et un plan du site listant l'accueil, le parcours et les articles publiés.
4. **Given** un code Search Console saisi dans l'admin, **Then** la balise de vérification est présente ; sinon elle est absente.

### User Story 2 - Afficher le site vite (Priority: P1)

1. **Given** l'accueil, **Then** le texte s'affiche sans attendre le moteur 3D, chargé après le premier affichage.
2. **Given** l'accueil, **Then** aucune ressource n'est demandée à un tiers pour les polices.
3. **Given** un fichier versionné, **Then** il est mis en cache longtemps.

### User Story 3 - Mesurer la fréquentation sans traceur tiers (Priority: P2)

1. **Given** la mesure configurée, **Then** les visites, ouvertures de projet, contacts et vues rapides sont comptés par un outil auto-hébergé.
2. **Given** aucune configuration, **Then** aucun script de mesure n'est chargé.
3. **Then** le tableau de bord de mesure n'est pas exposé publiquement.

### User Story 4 - Démarrer l'admin sur un poste neuf (Priority: P3)

1. **Given** un clone neuf, **When** les conteneurs démarrent, **Then** l'admin répond sans erreur de droits.

## Requirements *(mandatory)*

- **FR-001**: L'adresse publique et le code Search Console DOIVENT être des champs facultatifs de l'admin, validés des deux côtés.
- **FR-002**: URL canoniques, `og:url`, données structurées, robots et plan du site DOIVENT utiliser la même adresse.
- **FR-003**: Le moteur 3D DOIT sortir du chargement initial de l'accueil.
- **FR-004**: Les polices DOIVENT être servies par le site.
- **FR-005**: La mesure DOIT rester facultative, sans cookie et auto-hébergée.
- **FR-006**: Les droits d'écriture du backend DOIVENT être posés au démarrage du conteneur.

## Success Criteria *(mandatory)*

- **SC-001**: JavaScript initial de l'accueil en nette baisse par rapport à `main` (mesuré, compressé).
- **SC-002**: CLS < 0,1, aucune erreur console.
- **SC-003**: Aucune requête vers un domaine tiers au chargement de l'accueil.

## Assumptions

- Le code Search Console se saisit au même endroit que l'adresse, puisqu'il dépend du domaine.
- La mesure reste réglée par le déploiement, pas par l'admin.
