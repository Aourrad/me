# Feature Specification: Positionnement commercial et éditorial

**Feature Branch**: `008-commercial-positioning` · **Created**: 2026-12-29 · **Status**: Clarifiée le 2026-12-30

**Input**: mission ÉPURE V3, sections 6, 12 et 13. Textes : `docs/product/editorial-strategy.md`.

## User Scenarios & Testing *(mandatory)*
1. **US1 (P1)** Le premier écran dit en quelques secondes ce que je propose et comment me contacter.
2. **US2 (P1)** « Parlons de votre projet » mène à `/contact` (ou à l'e-mail si 011 n'est pas livré).
3. **US3 (P2)** À propos et Parcours racontent le parcours réel ; « Deux périodes regroupées. » disparaît.
4. **US4 (P2)** « L'essentiel en 30 secondes » répond à un client et propose « Présenter mon projet ».
5. **US5 (P2)** Le pied de page invite à la conversation ; les informations techniques passent sur une page de coulisses ; la révélation est conservée.
6. **US6 (P2)** Menu : Accueil, À propos, Services, Réalisations, Méthode, IA, Contact ; Stack hors menu.
7. **US7 (P3)** Expériences administrables dans Filament ; CV proposé seulement s'il est validé.

## Requirements *(mandatory)*
- **FR-001**: Hero et pied de page administrables par des champs facultatifs, repli embarqué.
- **FR-002**: Aucune scène 3D ajoutée ; storyline inchangée.
- **FR-003**: Aucune donnée commerciale inventée.
- **FR-004**: Tests de textes (« Sous le capot », identité, parcours) réécrits, pas supprimés.
- **FR-005**: Pied de page entièrement atteignable sur petits écrans avec textes longs.
- **FR-006**: Les entrées Services et Contact n'apparaissent que lorsque leurs pages existent.

## Success Criteria *(mandatory)*
Aucun débordement ni texte coupé aux 8 tailles ; menu lisible entre 761 et 1024 px ; CLS < 0,1.

## Clarifications
### Session 2026-12-30
- Q : textes de `editorial-strategy.md` ? → R : validés tels quels, sauf le titre de la section IA, gardé jusqu'au lot 010 (la
  scène montre encore l'assistant documentaire).
- Q : e-mail public ? → R : inchangé (décidé au lot 011).

Tranché par le dépôt :
- « Découvrir mes services » et l'entrée Services arrivent avec leurs pages, au lot 009 (FR-006).
- CV non fourni : le lien reste masqué tant que `profile.cv` est vide.
- Titre et description pour les moteurs : inchangés, ils n'ont pas été soumis à validation et gardent le métier visible.
- Expériences : liste facultative du contenu de la home, et non une table (voir research R2).
- Un contenu déjà enregistré garde ses titres : les nouveaux se saisissent dans l'admin.
