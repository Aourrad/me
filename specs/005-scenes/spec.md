# Feature Specification: Scènes

**Feature Branch**: `005-scenes` · **Created**: 2026-12-29 · **Status**: Approuvée (plan validé par le propriétaire)

**Input**: lot 005 du plan « enrichir ÉPURE en trois lots » (points 4, 5, 6 et 7).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Suivre une connexion de bout en bout (Priority: P1)

Au défilement, le schéma système occupe l'écran et raconte en cinq temps la connexion d'une personne à
un portail : besoin, navigateur, vérification d'identité, droits et données, mise en service.

**Independent Test**: défiler la section « Méthode » sur ordinateur et sur mobile.

1. **Given** la section, **When** le visiteur défile, **Then** les cinq temps s'enchaînent et l'étape 01, 02 ou 03 correspondante est marquée.
2. **Given** chaque bloc du schéma, **Then** il porte un nom courant, son nom technique, une phrase et une icône.
3. **Given** la scène, **When** « Passer cette scène » est activé, **Then** la page va à la section IA.
4. **Given** un écran ≤ 860 px, sans script, **Then** pas d'épinglage et tout est lisible.

### User Story 2 - Suivre une question posée à l'assistant (Priority: P1)

La section IA montre une question qui traverse la recherche, la rédaction, les sources et la mesure, avec
le schéma d'architecture correspondant.

1. **Given** la section sur ordinateur, **When** le visiteur défile, **Then** les étapes se succèdent et le bloc d'architecture concerné est mis en avant.
2. **Given** la liste des étapes, **When** l'une est choisie, **Then** son illustration s'affiche.
3. **Given** toute donnée illustrative, **Then** elle porte la mention « Exemple » et aucun chiffre n'est annoncé.
4. **Given** mouvement réduit, écran ≤ 860 px ou absence de script, **Then** pas d'épinglage, contenu lisible.

### User Story 3 - Comprendre les outils sans être technicien (Priority: P2)

1. **Given** la Stack, **Then** chaque outil montre sans survol : icône, nom, usage et « En clair ».
2. **Given** un outil survolé, focalisé ou choisi, **Then** lui seul est mis en évidence (remplace la mise en évidence groupée, voir `specs/007-stabilisation-ux-cms` US2).
3. **Given** un contenu sans « En clair », **Then** la carte reste correcte.

### User Story 4 - Être guidé vers le contact (Priority: P3)

1. **Given** la fin de page, **Then** un repère « Me contacter » suit la FAQ et mène au pied de page.
2. **Given** le pied de page révélé à plus de 40 %, **Then** menu, bouton mobile et rail s'effacent et ne sont plus atteignables ; ils reviennent en remontant. Le bouton de thème reste.

### Edge Cases

- 3 à 6 briques IA : au-delà de la quatrième, illustration générique.
- Écran bas ou étroit : la Stack défile normalement au lieu d'être épinglée.
- Écran bas (moins de 600 px de haut) : les scènes ne sont pas épinglées ; l’IA ne l’est qu’à partir de 1024 px de large.
- Passage large ↔ étroit pendant une scène : aucun contenu masqué.

## Requirements *(mandatory)*

- **FR-001**: La Méthode DOIT occuper l'écran et dérouler des temps liés aux trois étapes du contenu (six, un seul actif : `specs/007-stabilisation-ux-cms`, FR-002).
- **FR-002**: La section IA DOIT être pilotée par le défilement sur ordinateur, sans défilement automatique.
- **FR-003**: Les deux scènes DOIVENT offrir « Passer cette scène », accessible au clavier.
- **FR-004**: Le réseau 3D DOIT rester allumé pendant la scène IA et s'éteindre avant la Stack.
- **FR-005**: La Stack DOIT afficher ses descriptions en permanence et un champ « En clair » facultatif, éditable, validé des deux côtés.
- **FR-006**: Le menu DOIT s'effacer à la révélation du pied de page.
- **FR-007**: Chaque animation DOIT avoir un comportement mouvement réduit, mobile et sans script.
- **FR-008**: Aucune dépendance ajoutée ; aucun nombre de particules augmenté.

## Success Criteria *(mandatory)*

- **SC-001**: Aucun débordement ni texte coupé à 360×640, 390×844, 1280×720, 1440×900, deux thèmes.
- **SC-002**: Tout le texte des scènes est dans le HTML serveur.
- **SC-003**: CLS < 0,1, aucune erreur console, JavaScript au plus +5 % (compressé).
- **SC-004**: Chaque scène se quitte en une action.

## Assumptions

- Les illustrations IA suivent l'ordre des briques (chercher, générer, citer, mesurer, autre).
- Les légendes des schémas vivent dans le code, comme le blueprint actuel.
