# Feature Specification: Identité professionnelle

**Feature Branch**: `003-professional-identity`

**Created**: 2026-12-24

**Status**: Draft — en attente de validation

**Input**: User description: "003-professional-identity, à partir de docs/designs/003-professional-identity.md"

**Design de référence** : [docs/designs/003-professional-identity.md](../../docs/designs/003-professional-identity.md).
Les textes à publier (accueil, footer, parcours) sont ceux de ce document, repris à l'identique ;
ils ne sont pas recopiés ici. Ses notes internes et le PDF LinkedIn ne sont jamais publiés.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Comprendre qui est Amirouche en une visite courte (Priority: P1)

Un recruteur ouvre l'accueil et lit ce qu'Amirouche développe, les décisions qu'il prend et comment
le contacter.

**Why this priority**: c'est l'objectif du lot.

**Independent Test**: ouvrir l'accueil et comparer chaque texte au design (profil, six sections,
footer, titre et description de page).

**Acceptance Scenarios**:

1. **Given** l'accueil, **When** il est servi, **Then** le profil et les six sections portent les textes du design dans le document HTML, avant toute exécution côté navigateur.
2. **Given** le hero, **When** le visiteur veut voir les projets ou écrire, **Then** « Voir mes projets » est l'action principale et « Me contacter » reste disponible.
3. **Given** le footer, **When** il est révélé, **Then** il propose LinkedIn et GitHub, et aucun lien CV.
4. **Given** un partage du lien, **When** l'aperçu s'affiche, **Then** titre, description et image ne disent ni « Architecte » ni « Paris ».

---

### User Story 2 - Consulter le parcours (Priority: P2)

Depuis « À propos », le visiteur ouvre `/parcours` : récit court, expériences en liste
chronologique, formation, langues ; puis il revient à l'accueil.

**Why this priority**: approfondit sans allonger le défilement principal.

**Independent Test**: ouvrir `/parcours` en direct, puis depuis l'accueil au clavier, puis revenir.

**Acceptance Scenarios**:

1. **Given** l'accueil, **When** le visiteur active le lien de « À propos » au clavier, **Then** `/parcours` s'affiche.
2. **Given** `/parcours` ouvert en direct, **When** il est servi, **Then** tout le contenu est dans le document HTML, avec un titre et une description propres.
3. **Given** `/parcours` ouvert depuis l'accueil, **When** le visiteur revient en arrière, **Then** l'accueil retrouve sa position, sa scène et ses animations sans erreur.

---

### User Story 3 - Ne jamais promettre une page absente (Priority: P2)

Les trois cartes projets se lisent, mais ne se présentent pas comme des liens tant que leur étude
de cas (lot 004) n'existe pas.

**Why this priority**: un lien mort ou vers sa propre section décrédibilise la page.

**Independent Test**: vérifier qu'aucune carte n'est focusable, cliquable ni marquée « Ouvrir ».

**Acceptance Scenarios**:

1. **Given** une carte sans destination, **When** le visiteur la survole ou parcourt la page au clavier, **Then** ni curseur « Ouvrir », ni flèche, ni zoom, ni arrêt de tabulation.
2. **Given** une carte avec une destination existante (`https://…` ou page du site), **When** elle est affichée, **Then** elle se comporte comme avant.
3. **Given** un contenu du back-office pointant vers une page qui n'existe pas, **When** il est affiché, **Then** la carte est en lecture seule.

---

### User Story 4 - Mettre à jour un back-office déjà rempli (Priority: P3)

Le propriétaire dispose d'une sauvegarde à faire et d'un tableau champ par champ pour reporter les
textes dans « Contenu de la home », sans réinitialiser la base.

**Why this priority**: sans ce report, un site branché sur le back-office garde les anciens textes.

**Independent Test**: suivre le guide sur une base locale remplie ; l'accueil affiche les nouveaux textes.

**Acceptance Scenarios**:

1. **Given** une base déjà remplie, **When** le lot est déployé, **Then** aucun contenu existant n'est écrasé.
2. **Given** le guide, **When** il est suivi, **Then** chaque champ modifié est couvert et la saisie est acceptée par le formulaire.

### Edge Cases

- Back-office actif mais pas encore mis à jour : profil et footer d'identité nouveaux (code), textes de section anciens (base). Attendu, signalé dans le guide ; fenêtre fermée par la saisie Filament.
- Back-office en panne ou invalide : contenu embarqué, à jour.
- Chevauchement janvier–juin 2022 : les deux expériences sont listées telles quelles, sans lien ni durée additionnée.
- Ancienne valeur `#projets` en base : acceptée, carte en lecture seule.
- Textes plus longs à 360×640, et méthode épinglée sur écran bas : rien n'est coupé, sans réduire la police.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Nom, rôle, accroche, localisation (« Île-de-France ») et LinkedIn DOIVENT suivre le design ; l'e-mail actuel est conservé, le CV reste vide.
- **FR-002**: Le titre et la description de page (et de partage) de l'accueil DOIVENT être ceux du design.
- **FR-003**: Les données structurées DOIVENT déclarer la région comme région, pas comme ville, et lister GitHub et LinkedIn.
- **FR-004**: L'image de partage DOIT être refaite avec le nouveau rôle et la nouvelle localisation.
- **FR-005**: Les six sections et le colophon DOIVENT porter les textes du design ; identifiants, ordre, nombre d'éléments (3 projets, 3 étapes, centre + 5 nœuds, 6 outils) conservés.
- **FR-006**: L'hero DOIT proposer « Voir mes projets » (action principale, vers Projets) et « Me contacter ».
- **FR-007**: « À propos » DOIT mener à `/parcours`, lien placé dans la page et non dans le contenu éditable.
- **FR-008**: `/parcours` DOIT présenter le récit, cinq expériences en liste ordonnée accessible, la formation et les langues, avec un retour à l'accueil, sans niveau CECRL ni intitulé « Architecte » / « AI Engineer ».
- **FR-009**: Une carte dont la destination est une ancre de sa propre section ou un chemin local inconnu du routeur du site DOIT être en lecture seule. Limites : un slug d'article inconnu ou une autre ancre restent des liens ; un fichier servi hors routeur passe en lecture seule (utiliser `https://`).
- **FR-010**: Aucun lien vers `/projets/identite`, `/projets/deploiement` ni `/projets/assistant-documentaire` dans ce lot.
- **FR-011**: Le contrat de contenu (structure et bornes) NE DOIT PAS changer ; ses deux copies de référence restent identiques.
- **FR-012**: Aucun contenu en base ne DOIT être réinitialisé ; un guide de sauvegarde et de saisie DOIT être livré.
- **FR-013**: Design, scène 3D, chorégraphie, défilement, mouvement réduit et optimisations de la version 002 NE DOIVENT PAS changer ; aucune dépendance ajoutée. Exceptions à valider (D5, D1) : correctifs de mise en page de Méthode et Stack, échange des styles des deux actions du hero.
- **FR-014**: Le dépôt ne DOIT contenir ni téléphone, ni adresse privée, ni PDF LinkedIn.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100 % des textes publiés correspondent au design, hors textes ajoutés ci-dessous (D7) et espaces insécables avant « ? ».
- **SC-002**: 0 lien interne menant à une page inexistante.
- **SC-003**: Aucun texte coupé ni débordement horizontal à 360×640, 390×844 et 1440×900, thèmes clair et sombre, mouvement normal et réduit.
- **SC-006**: À 1280×720, le surtitre de Méthode est à 100 px au moins du haut ; à 900×700 il reste en partie sous le voile du menu (exception connue).
- **SC-004**: `/parcours` atteint en deux actions au plus depuis le haut de l'accueil et entièrement utilisable au clavier.
- **SC-005**: Toutes les vérifications vertes au départ le restent ; seules les attentes rendues fausses par ce lot sont modifiées.

## Décisions à valider

Choix par défaut appliqués au plan et aux tâches ; à confirmer avant l'implémentation.

| # | Question | Défaut retenu | Autre option |
|---|---|---|---|
| D1 | Le design dit « Action principale — Voir mes projets », alors que le bouton principal est « Me contacter ». | Les deux échangent leurs styles. | Garder « Me contacter » en bouton, renommer seulement le lien. |
| D2 | L'étude IA peut-elle être publique ? | Oui plus tard : carte « assistant » en lecture seule. | La remplacer par la carte « ÉPURE, du texte à la 3D » (lien GitHub). |
| D3 | Les coordonnées du footer (48.8566°N · 2.3522°E) désignent Paris. | Conservées (élément graphique). | Les retirer. |
| D4 | « Deux périodes regroupées » (Zen Value) : texte public ou note interne ? | Affiché. | Masqué. |
| D5 | Les textes du design écrasent le schéma de Méthode et coupent les descriptions Stack en mobile. | Deux correctifs CSS, police inchangée. | Raccourcir les textes. |
| D6 | `/parcours` écrit dans le code, hors back-office (dérogation au principe V). | Accepté pour ce lot. | Page à blocs du CMS. |
| D7 | Textes absents du design. | Ceux ci-dessous. | Vos formulations. |
| D8 | Le design dit de ne pas publier ses notes internes ; le dépôt du site est public. | Design non commité. | Le commiter en acceptant sa publication. |

Textes ajoutés (D7) :

- Titre de `/parcours` : « Parcours — Amirouche Ourrad »
- Description de `/parcours` : « Du management d'équipe au développement full stack et DevOps : expériences, formation et langues d'Amirouche Ourrad. »
- Étiquette du centre IA : « IA.00 · QUESTION »

À relire avant publication (hors implémentation) : formulations à la première personne,
chevauchement des postes, noms d'employeurs, mention « PEO », version publique du CV.

## Assumptions

- Contenu de `/parcours` fixe, livré avec le site (pas d'édition dans le back-office dans ce lot).
- « Conserver le lien GitHub existant » vise le footer : l'hero n'en a pas.
- « Onze ans » couvre novembre 2007 à octobre 2018.
- Études de cas (004), Journal (005) et démo (006) hors périmètre.
