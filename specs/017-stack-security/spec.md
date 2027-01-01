# Feature Specification: Outils et sécurité expliqués à tous

**Feature Branch**: `017-stack-security` · **Created**: 2026-12-31 · **Status**: Validée (délégation)

**Input**: feuille de route V4, lot 017.

## User Scenarios & Testing *(mandatory)*

### US1 — Comprendre à quoi sert chaque outil (P1)
Un visiteur sans bagage technique lit des noms d'outils sans savoir ce qu'ils changent pour lui.
**Test indépendant** : lire la section Stack sans cliquer, puis choisir une carte.
1. **Given** la section Stack, **Then** huit cartes affichent un nom, une description et une phrase « En clair ».
2. **Given** la carte Keycloak / VPN, **Then** ses deux rôles sont distingués.
3. **Given** le survol, le clic, le clavier ou le toucher, **Then** une seule carte est mise en évidence.
4. **Given** la prestation d'hébergement publiée, **Then** un lien mène à ses mesures de protection.

### US2 — Savoir comment un site est protégé, et qui paie quoi (P1)
**Test indépendant** : ouvrir la prestation d'hébergement, lire « Protéger votre site et vos données ».
1. **Given** la page, **Then** chaque mesure est expliquée en mots simples et porte une mention : inclus, en option, facturé par un fournisseur ou à étudier.
2. **Given** l'introduction, **Then** elle dit qu'aucun site n'est invulnérable.
3. **Given** une prestation sans mesure, **Then** la partie n'apparaît pas.

### US3 — Le propriétaire garde la main (P2)
**Test indépendant** : base existante modifiée, simulation, application, restauration.
1. **Given** un contenu déjà en base, **When** la mise à jour est installée, **Then** rien n'est remplacé sans demande.
2. **Given** la commande d'import, **Then** elle montre les ajouts avant de les écrire, et la version précédente de l'accueil reste restaurable.
3. **Given** l'administration, **Then** les mesures sont modifiables, et une liste vidée reste vide.

### Edge Cases
Interface déployée avant ou après l'API ; prestation dépubliée ; mention inconnue ; noms longs sur 360 px ; fiche modifiée dans l'administration.

## Requirements *(mandatory)*
- **FR-001** Huit cartes au plus ; toutes les technologies actuelles sont conservées ; textes « En clair » de la feuille de route.
- **FR-002** Aucun texte n'affirme une expérience non confirmée (Rust, Cloudflare, React, VPN, GitHub) ni une référence client ; le titre de la section ne dit plus « que j'utilise ».
- **FR-003** Une carte choisie à la fois : survol, clic, clavier, toucher. Les six temps du schéma de la Méthode sont inchangés.
- **FR-004** La prestation d'hébergement couvre : domaine et DNS, certificat HTTPS, pare-feu web, robots, avis CVE, correctifs, double authentification, VPN, chiffrement des sauvegardes, clés, restauration.
- **FR-005** Chaque mesure porte une seule des quatre mentions.
- **FR-006** « Chiffrement » pour les données, « estimation budgétaire » pour le coût, sur les pages publiques des prestations.
- **FR-007** Les mesures font partie du contrat des prestations, facultatives, contrôlées des deux côtés et modifiables dans l'administration.
- **FR-008** Installation neuve : contenu complet. Installation existante : colonne ajoutée vide, remplie seulement par l'import, après simulation.

## Clarifications
### Session 2026-12-31
Grille d'analyse appliquée sans question posée (autorisation de la mission) ; décisions réversibles :
- Cartes Rust et Cloudflare avant confirmation ? Préparées, avec un texte qui explique l'outil sans parler d'expérience. Le propriétaire confirme ou les retire avant la mise en ligne.
- Mentions « inclus » ? Limitées à ce que la page promet déjà (domaine, HTTPS, restauration). Le reste est en option, à étudier ou facturé par un fournisseur.
- Mesures en texte libre ou structurées ? Structurées : la mention doit être visible et contrôlée.
- Catalogue filtrable d'une carte par technologie ? Hors périmètre, à la demande du propriétaire.

## Success Criteria *(mandatory)*
- **SC-001** 8 cartes sur 8 ont une phrase « En clair » lisible sans action.
- **SC-002** 11 mesures, chacune avec une mention.
- **SC-003** Aucun débordement horizontal en 360, 390, 1280 et 1440 px, dans les deux thèmes.
- **SC-004** Zéro contenu existant modifié par l'installation seule.

## Key Entities
**Mesure de protection** : nom, explication, mention. Rattachée à une prestation, ordonnée.

## Assumptions
Les mentions sont une proposition commerciale : le propriétaire les valide avant la mise en ligne.
