# Feature Specification: Stabilisation technique et corrections UX

**Feature Branch**: `007-stabilisation-ux-cms` · **Created**: 2026-12-29 · **Status**: Brouillon, en attente de validation

**Input**: mission ÉPURE V3, section 5.

## User Scenarios & Testing *(mandatory)*

### US1 - Suivre le schéma une étape à la fois (P1)
1. **Given** la Méthode, **When** le visiteur défile, **Then** « Service métier » puis « Informations » s'activent l'un après l'autre.
2. **Then** un seul élément du schéma est actif ; les précédents sont « terminés », les suivants « à venir ».
3. **When** il remonte, **Then** les étapes reviennent dans l'ordre inverse.

### US2 - Choisir une technologie (P1)
1. **Given** la Stack, **When** une carte est survolée, focalisée, cliquée ou touchée, **Then** elle seule est mise en évidence.
2. **When** le pointeur sort, **Then** la carte focalisée, sinon choisie, redevient active.

Cette exigence **remplace** l'US3.2 de `specs/005-scenes` (mise en évidence groupée).

### US3 - Lire un article publié depuis l'admin (P1)
1. **Given** un article créé dans Filament, **When** il est ouvert au clic ou après actualisation, **Then** il s'affiche.
2. **Given** un article inexistant, **Then** 404. **Given** l'API indisponible, **Then** 503 ; trop lente, 504 ; réponse illisible, 502.
3. **Given** le CMS désactivé sans adresse d'API, **Then** les articles de démonstration restent disponibles.

### US4 - Titre principal (P2)
1. **Given** l'accueil, **Then** le nom est l'unique H1, à l'apparence inchangée.

### US5 - Menu en fin de page (P2)
1. **Given** 1280×720, **When** « Me contacter » mène au pied de page, **Then** le menu s'efface à chaque fois, avec ou sans WebGL.

### US6 - Lire sur mobile (P2)
1. **Given** un écran ≤ 760 px, **Then** textes et boutons restent contrastés devant les particules, dans les deux thèmes.

### US7 - Faire évoluer les contenus sans rien perdre (P2)
1. **Given** un contenu ancien, **When** l'import est simulé, **Then** les ajouts sont listés et rien n'est écrit.
2. **When** il est appliqué, **Then** seules les clés absentes sont ajoutées, après sauvegarde.
3. **Then** une version antérieure est restaurable depuis Filament.
4. **Given** la production, **When** la base est semée, **Then** aucun article ni page de démonstration n'est créé ou réécrit.

### Edge Cases
- Défilement rapide ou saut par le menu : le schéma montre l'état de la position d'arrivée.
- Contenu avec 3 ou 8 technologies : même règle de sélection unique.
- Liste d'articles vide : état vide, pas de démonstration.
- Import dont le résultat serait invalide : refusé, rien n'est écrit.
- Articles de démonstration déjà en base de production : signalés dans le guide, jamais supprimés automatiquement.

## Requirements *(mandatory)*
- **FR-001**: Une fonction unique DOIT déterminer l'élément actif du schéma et l'étape du contenu.
- **FR-002**: La Méthode compte six temps (remplace les cinq de 005 FR-001), sans allonger la section.
- **FR-003**: Au plus une carte de la Stack DOIT être mise en évidence.
- **FR-004**: Une adresse d'API publique vide avec CMS actif signifie « même origine ».
- **FR-005**: Une erreur d'API NE DOIT PAS devenir une 404 ni faire afficher la démonstration.
- **FR-006**: L'accueil DOIT avoir un seul H1 et une hiérarchie H2/H3 cohérente.
- **FR-007**: La cause du défaut de menu DOIT être reproduite avant correction ; pas d'allongement de délai de test.
- **FR-008**: La lisibilité mobile NE DOIT PAS modifier le nombre de particules.
- **FR-009**: Chaque enregistrement ou import de la home DOIT conserver la version précédente.
- **FR-010**: Les pages d'erreur DOIVENT porter le bon statut et ne pas être indexables.
- **FR-011**: Aucune dépendance ajoutée.

## Success Criteria *(mandatory)*
- **SC-001**: À chaque seuil (avant, sur, après), exactement un élément actif.
- **SC-002**: Aucun scénario de souris, clavier ou tactile n'allume deux cartes.
- **SC-003**: Le test « Fin de page » passe 30 fois de suite.
- **SC-004**: CLS < 0,1, aucune erreur console, contrastes AA.
- **SC-005**: Après import, aucune valeur existante n'a changé.

## Assumptions
- « Version du contenu » : compteur en base, hors du contrat public.
- Sélection de la Stack : une carte touchée reste choisie jusqu'à un autre choix.
