# Feature Specification: Retour à l'accueil là où on l'a quitté

**Feature Branch**: `015-navigation-memory` · **Created**: 2026-12-31 · **Status**: Validée (délégation)

**Input**: feuille de route V4, lot 015.

## User Scenarios & Testing *(mandatory)*

### US1 — « ← Accueil » ramène à l'endroit quitté (P1)
Aujourd'hui le lien « ← ÉPURE » renvoie en haut de l'accueil : le visiteur perd sa place.
**Test indépendant** : quitter l'accueil depuis une carte, passer par deux pages, cliquer « ← Accueil ».
1. **Given** un départ depuis une étude, une prestation, l'IA, le parcours, le Journal ou Contact, **When** le visiteur clique « ← Accueil » même après deux pages internes, **Then** l'accueil s'affiche à la position quittée et le focus revient sur le lien utilisé.
2. **Given** un départ depuis la fenêtre d'un projet, **Then** la carte du projet est retrouvée, la fenêtre reste fermée.
3. **Given** une page ouverte directement, **Then** « ← Accueil » mène en haut de l'accueil.
4. **Given** une page interne actualisée, **Then** l'origine est conservée.
5. **Given** le bouton Précédent ou Suivant, **Then** la position mémorisée par le navigateur s'applique, comme avant.

### US2 — Une transition courte et unique (P2)
**Test indépendant** : naviguer entre pages, compter les effets et mesurer leur durée.
1. **Given** un changement de page, **Then** un seul fondu de 320 ms avec 6 px de décalage, sans écran blanc.
2. **Given** une ancre de la même page ou un lien externe, **Then** aucune transition de page.
3. **Given** le mouvement réduit, **Then** aucun effet.

### US3 — Le formulaire de contact n'est pas perdu (P2)
**Test indépendant** : commencer une demande, cliquer « ← Accueil », revenir à Contact.
1. **Given** une saisie commencée, **When** le visiteur change de page puis revient, **Then** la saisie et l'étape sont là.
2. **Given** une saisie commencée, **When** il ferme ou actualise l'onglet, **Then** le navigateur demande confirmation.
3. **Given** une demande enregistrée, **Then** rien n'est conservé.

### Edge Cases
Largeur changée entre l'aller et le retour ; lien disparu du CMS ; section épinglée ; stockage du navigateur refusé ; double clic ; navigation annulée ; molette pendant la restauration ; ouverture dans un nouvel onglet ; page d'erreur ; navigateur sans View Transitions.

## Requirements *(mandatory)*
- **FR-001** Tous les liens de retour vers l'accueil (barre, fils d'Ariane, bas d'article, page d'erreur) partagent un même comportement ; la barre affiche « ← Accueil ». La marque ÉPURE reste ailleurs.
- **FR-002** L'origine est enregistrée à chaque départ de l'accueil, dans l'onglet seulement : section, progression dans la section, déclencheur. Aucune donnée saisie.
- **FR-003** Une navigation entre pages internes ne modifie pas l'origine ; tout affichage de l'accueil l'efface.
- **FR-004** À taille constante, l'écart de position est de 2 px au plus, sections épinglées comprises.
- **FR-005** Si la taille ou le contenu a changé : le déclencheur est visible ; s'il n'existe plus, la section ; sinon le haut.
- **FR-006** Aucun passage visible par le haut ; la position est corrigée tant que la page s'installe (1,5 s au plus) et abandonnée dès que le visiteur agit.
- **FR-007** Le focus est rendu au déclencheur, à défaut à la section, sans second saut.
- **FR-008** Une ancre explicite et Précédent/Suivant restent prioritaires sur l'origine.
- **FR-009** Un seul effet par changement de page, 280 à 360 ms, 4 à 8 px ; aucun pour une ancre, un lien externe ou en mouvement réduit.
- **FR-010** La saisie du formulaire survit à une navigation interne, en mémoire seulement ; fermer ou actualiser demande confirmation.

## Clarifications
### Session 2026-12-31
Grille d'analyse appliquée sans question posée (autorisation de la mission) ; décisions réversibles :
- « Position de secours » de la feuille de route ? La section, puis le haut : une position en pixels est fausse dès que la page change, et inutile sinon.
- Brouillon : confirmation à chaque départ ou conservation ? **Conservation** en mémoire. Une confirmation gênerait aussi les départs voulus, et le formulaire lui-même mène à Confidentialité.
- Études ouvertes depuis l'accueil ? Elles rechargeaient toute la page ; elles passent par la navigation interne, sinon il n'y a ni fondu ni mémoire du brouillon.
- Navigateurs sans View Transitions ? Sortie puis entrée de 160 ms chacune : un vrai fondu croisé y est impossible.

## Success Criteria *(mandatory)*
- **SC-001** Écart de 2 px au plus au retour depuis les six types de page.
- **SC-002** Aucune image peinte en haut de page lors d'un retour vers une section plus basse.
- **SC-003** Focus sur le déclencheur dans 100 % des retours où il existe encore.
- **SC-004** Une transition par navigation, 320 ms.
- **SC-005** Zéro caractère perdu après un aller-retour depuis Contact.

## Assumptions
L'origine vit le temps de l'onglet. Le bouton Précédent garde son comportement actuel, focus compris.
