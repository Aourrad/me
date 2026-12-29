# Feature Specification: Demandes de projets

**Feature Branch**: `011-project-request-management` · **Created**: 2026-12-29 · **Status**: Brouillon

**Input**: mission ÉPURE V3, section 9. Plan et tâches au démarrage du lot.

## User Scenarios & Testing *(mandatory)*

### US1 - Présenter son projet (P1)
1. `/contact` : 3 étapes (projet, besoin, coordonnées), retour sans perte, récapitulatif modifiable.
2. `?type=…` présélectionne la catégorie.
3. La confirmation n'apparaît qu'après enregistrement ; aucun délai annoncé.
4. Sans JavaScript : lien e-mail à la place du formulaire.

### US2 - Traiter les demandes (P1)
Liste, détail, recherche, filtres (statut, prestation, budget, date), notes, historique, archivage,
suppression, export CSV.

Statuts : Nouvelle, En cours de qualification, À contacter, Contactée, Rendez-vous prévu, Devis à préparer,
Devis envoyé, Acceptée, En cours, Terminée, Refusée, Archivée.

### US3 - Être prévenu (P2)
Notification à l'administrateur et accusé de réception si SMTP est configuré ; un échec n'annule rien et se voit
dans l'admin.

### US4 - Synthèse (P3)
Nouvelles, à traiter, répartition par service, évolution mensuelle, transformation si calculable.

## Requirements *(mandatory)*
- **FR-001**: Validation côté serveur et côté navigateur, messages compréhensibles.
- **FR-002**: Antispam, limitation de fréquence et anti double envoi.
- **FR-003**: L'IP réelle du visiteur DOIT être restituée avant d'activer la limitation.
- **FR-004**: Aucune donnée personnelle dans les journaux, Umami ou un service d'IA.
- **FR-005**: Page de confidentialité et mentions légales publiées avant mise en production.
- **FR-006**: Conservation configurable, avec purge planifiée.
- **FR-007**: Accès réservé aux administrateurs ; export tracé, cellules protégées contre l'injection de formules.
- **FR-008**: Aucune inscription à une liste, aucun compte demandé.
- **Hors V1 (D3)** : pièces jointes (PDF, images), à ajouter avec un antivirus et un stockage privé.

## Success Criteria *(mandatory)*
- Une demande est enregistrée même si l'e-mail échoue.
- Un double clic ne crée qu'une demande.
- Parcours complet au clavier, à 360×640, dans les deux thèmes.

## À obtenir avant le lot
SMTP, identité légale, durée de conservation, tranches de budget (ou aucune), e-mail destinataire.
Sauvegarde de la base à mettre en place : les demandes ne sont pas reconstituables.

Détails : [data-model.md](data-model.md), [API](contracts/project-requests-api.md).
