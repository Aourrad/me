# Feature Specification: ÉPURE Motion Experience V2

**Feature Branch**: `002-motion-experience`

**Created**: 2026-12-23

**Status**: Validée le 2026-12-23 (plan et propositions)

**Input**: mission « ÉPURE Motion Experience V2 » (expérience premium, organique, continue) et
analyse de chorégraphie demandée par [docs/designs/motion-experience-v2.md](../../docs/designs/motion-experience-v2.md).
La timeline par section est dans [motion-design-system.md](motion-design-system.md), l'audit dans
[research.md](research.md), les mesures dans [performance-budget.md](performance-budget.md).

## User Scenarios & Testing

### User Story 1 — Un défilement fluide et identique sur tous les écrans (P1)

Le visiteur fait défiler la page, change de sens, saute à une section : la scène répond sans
retard perceptible et de la même façon à 30, 60, 90, 120 ou 144 images par seconde.

**Why this priority**: c'est la cause première du manque de fluidité ; tout le reste s'appuie dessus.

**Independent Test**: rejouer le même parcours à plusieurs cadences et comparer l'état de la
scène aux mêmes instants.

**Acceptance Scenarios**:

1. **Given** une cadence de 30 puis 144 images/s, **When** le visiteur saute d'une section à
   l'autre, **Then** la scène atteint 95 % de son état final dans le même délai (±10 %).
2. **Given** un défilement en cours, **When** le visiteur inverse le sens, **Then** la scène
   change de direction sans palier ni à-coup.
3. **Given** un déplacement automatique en cours (menu, clavier), **When** le visiteur agit
   (molette, toucher, clavier), **Then** le déplacement s'arrête et l'action est prise en compte.
4. **Given** un onglet masqué plusieurs secondes, **When** il redevient visible, **Then** aucune
   forme ne saute.
5. **Given** deux appuis rapides sur « suivant », **Then** la page avance de deux sections.

### User Story 2 — Une narration continue autour des particules (P1)

Chaque section a sa forme (nébuleuse, sphère, constellations, grille, réseau, tore, extinction),
le texte se pose quand la composition se stabilise, et tout est réversible.

**Why this priority**: c'est la promesse de la V2.

**Independent Test**: parcourir la page dans les deux sens et capturer chaque section à l'arrêt.

**Acceptance Scenarios**:

1. **Given** le haut de page, **When** le visiteur descend jusqu'au pied de page, **Then** les
   formes se succèdent sans téléportation et le pied de page se révèle sans rupture.
2. **Given** n'importe quelle position, **When** le visiteur y revient par le haut ou par le bas,
   **Then** la composition est la même.
3. **Given** un mobile, **Then** la forme ne gêne pas la lecture du texte.
4. **Given** le retour depuis un article, **Then** la scène réapparaît dans l'état de la position
   restaurée, sans rejouer la suite des formes.

### User Story 3 — Une interface cohérente et calme (P1)

Titres, cartes, navigation, menu, curseur, thèmes et transitions de page obéissent aux mêmes
durées, courbes et amplitudes ; les mouvements sans fonction disparaissent ou s'apaisent.

**Independent Test**: inventaire des animations comparé au tableau de `motion-design-system.md`.

**Acceptance Scenarios**:

1. **Given** une section au repos pendant 5 s, **Then** au plus un mouvement d'ambiance (la scène ; le grain est figé)
   et un mouvement explicatif (schéma de la section) sont actifs.
2. **Given** le menu mobile fermé, **When** on navigue au clavier, **Then** ses liens sont
   inatteignables ; ouvert, le focus y reste et la page derrière ne défile pas.
3. **Given** une carte survolée ou atteinte au clavier, **Then** inclinaison ≤ 4°, zoom ≤ 1,035.
4. **Given** une rotation d'écran, **Then** les lignes des titres restent correctement coupées.
5. **Given** un changement de page, **Then** une seule transition est jouée.

### User Story 4 — Accessible et robuste (P2)

**Acceptance Scenarios**:

1. **Given** « réduire les animations », **Then** particules et caméra ne bougent qu'en réponse
   au défilement (ni dérive, ni rotation, ni parallaxe pointeur), et tout le contenu reste lisible.
2. **Given** ce réglage changé en cours de visite, **Then** il s'applique sans rechargement.
3. **Given** un navigateur sans rendu 3D, ou un rendu 3D perdu, **Then** la page reste complète,
   lisible et sans erreur.
4. **Given** dix allers-retours entre l'accueil et un article, **Then** ni écouteur, ni boucle,
   ni ressource graphique ne s'accumulent.

### Edge Cases

- Barre d'adresse mobile qui change la hauteur d'écran pendant le défilement.
- Fenêtre déplacée vers un écran de densité différente.
- Navigation vers la section déjà affichée ; dernière section ; pied de page plus haut que l'écran.
- Contenu CMS plus long que prévu (titres sur 4 lignes).
- Changement de thème au milieu d'une transformation.

## Requirements

### Functional Requirements

- **FR-001**: Les mouvements DOIVENT s'exprimer en temps et non en images.
- **FR-002**: Entre l'entrée du visiteur et l'image, au plus deux lissages successifs DOIVENT
  subsister ; la progression et la caméra atteignent 95 % du trajet en moins de 450 ms (molette).
- **FR-003**: Les sauts de section DOIVENT durer selon la distance (0,38 à 1,65 s), être
  interruptibles, et identiques au clic et au clavier ; le tactile reste natif.
- **FR-004**: La chorégraphie DOIT suivre `motion-design-system.md`, réversible à toute position.
- **FR-005**: Les durées, courbes, amortissements, amplitudes et seuils DOIVENT avoir une source
  unique, partagée par les animations scriptées et les styles.
- **FR-006**: Les titres DOIVENT se révéler par lignes ou groupes de mots (12–24 px, décalage
  50–80 ms, 600–800 ms) et se recouper après redimensionnement.
- **FR-007**: Les cartes gardent saisie et lancer, sans rebond ; réaction identique au clavier.
- **FR-008**: Le menu mobile fermé DOIT être hors du parcours clavier et lecteur d'écran.
- **FR-009**: Une seule transition de page à la fois, avec repli.
- **FR-010**: La préférence « réduire les animations » DOIT couvrir toutes les animations.
- **FR-011**: Sans rendu 3D, le contenu reste entièrement utilisable.
- **FR-012**: La qualité DOIT se dégrader puis remonter d'elle-même selon la cadence mesurée, par
  des paliers qui ont un effet réel.
- **FR-013**: Aucune fonctionnalité existante, ni le contrat de contenu, ni le texte rendu côté
  serveur ne DOIVENT être retirés.

## Success Criteria

- **SC-001**: délai d'établissement de la progression et de la caméra identique à ±10 % entre 30 et 144 images/s.
- **SC-002**: ≥ 58 images/s sur la machine de référence pendant le défilement, à 1440×900 et
  1920×1080 (médiane de 3 passes), à comparer à l'état initial de `performance-budget.md`.
- **SC-003**: LCP < 2,5 s, CLS < 0,1, INP < 200 ms en laboratoire (le terrain reste à mesurer).
- **SC-004**: au repos, zéro recalcul de mise en page par image.
- **SC-005**: aucune erreur console aux cinq résolutions 360×640, 390×844, 768×1024, 1440×900,
  1920×1080.
- **SC-006**: les tests existants passent toujours (hors attentes de la table à 5 formes,
  mises à jour avec elle).

## Assumptions

Choix **validés** par l'utilisateur le 2026-12-23 (dont `lerp 0.15` et les paliers de qualité par résolution) :

- **A-1** Réseau neuronal : aujourd'hui désactivé. Réactivé pour la seule section IA, sur
  ordinateur, à condition de tenir SC-002.
- **A-2** Formes : une seule forme ajoutée (constellations, section Projets) ; le réseau se
  superpose à la grille ; l'extinction au contact est une baisse d'intensité, pas une forme.
- **A-3** Le nombre de particules ne change pas.
- **A-4** Les flèches/j/k continuent de sauter de section (fonctionnalité existante).
- **A-5** La préférence CLAUDE.md « zéro border-radius » et la palette sont inchangées.
- **A-6** Backend et contrat CMS hors périmètre.
