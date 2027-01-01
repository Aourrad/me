# Feature Specification: Démarrage de la scène 3D

**Feature Branch**: `016-scene-startup` · **Created**: 2026-12-31 · **Status**: Validée (délégation)

**Input**: feuille de route V4, lot 016.

## User Scenarios & Testing *(mandatory)*

### US1 — Un signe discret pendant que la scène arrive (P1)
Sur une connexion ou un appareil lent, le fond reste vide puis le nuage apparaît d'un coup.
**Test indépendant** : retarder le moteur, observer le fond, puis le laisser arriver.
1. **Given** une première image qui tarde plus de 150 ms, **Then** quelques points aux couleurs du nuage se rapprochent doucement, puis se fondent dans la scène en 180 à 250 ms.
2. **Given** une scène prête avant 150 ms, **Then** rien ne s'affiche.
3. **Given** le motif affiché, **Then** le nom, les liens et le bouton principal restent visibles et utilisables.
4. **Given** un retour à l'accueil dans le même onglet, **Then** le motif n'est pas rejoué.

### US2 — Jamais d'attente sans fin (P1)
**Test indépendant** : couper WebGL, faire échouer le moteur, dépasser 3 s.
1. **Given** WebGL absent, une erreur ou plus de 3 s, **Then** le motif disparaît et le fond reste sobre.
2. **Given** un départ de l'accueil avant l'arrivée du moteur, **Then** aucune erreur ni tâche restante.
3. **Given** le mouvement réduit, **Then** aucun motif.

### US3 — Un texte lisible devant les particules (P2)
**Test indépendant** : comparer les captures avant et après, dans les deux thèmes, sur mobile et ordinateur.
1. **Given** des particules derrière un titre ou une accroche, **Then** elles sont atténuées derrière le texte, et gardent leur intensité ailleurs.

### Edge Cases
Moteur prêt après les 3 s ; module introuvable ; contexte refusé ; onglet en arrière-plan ; changement de thème pendant l'attente ; lecteur d'écran.

## Requirements *(mandatory)*
- **FR-001** Le chargement différé du moteur est conservé.
- **FR-002** Import du module, création du contexte et première image rendue sont trois étapes distinctes et mesurables ; seule la dernière termine l'attente.
- **FR-003** Le motif apparaît après 150 ms d'attente, une seule fois par onglet chargé, sans durée minimale ni pourcentage.
- **FR-004** Sortie en fondu de 180 à 250 ms.
- **FR-005** Retrait si WebGL est absent, en cas d'erreur, ou 3 s après le montage. Un moteur plus lent s'affiche quand même, sans motif.
- **FR-006** Le motif est sous le contenu, ignoré du pointeur et des lecteurs d'écran.
- **FR-007** Aucun motif en mouvement réduit.
- **FR-008** Temporisations et écouteurs retirés au départ de la page.
- **FR-009** Titres et accroches sur fond libre reçoivent un voile local ; la scène garde son nombre de particules et son intensité.
- **FR-010** Une erreur du moteur ne casse pas la page.

## Clarifications
### Session 2026-12-31
Grille d'analyse appliquée sans question posée (autorisation de la mission) ; décisions réversibles :
- « Même onglet » : jusqu'au rechargement complet. Après un rechargement, l'attente est réelle et le motif redevient utile.
- Atténuer dans le moteur ou derrière le texte ? Derrière le texte : le voile du chapô existe déjà, ne coûte rien par image et suit la taille du texte.
- Moteur prêt après 3 s ? Il s'affiche : le délai concerne le motif, pas la scène.

## Success Criteria *(mandatory)*
- **SC-001** Aucun affichage du motif quand la première image arrive en moins de 150 ms.
- **SC-002** Plus aucun motif 3,3 s après le montage, dans tous les cas.
- **SC-003** Décalage de mise en page inchangé ; temps d'affichage du plus grand élément dans la marge de mesure ; moins de 2 Ko de JavaScript initial ajoutés.
- **SC-004** Contraste des titres et accroches d'au moins 4,5:1 sur leur fond voilé, dans les deux thèmes.

## Assumptions
Les mesures faites ici sont des mesures de laboratoire, sur un poste sans carte graphique.
