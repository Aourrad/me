# Feature Specification: Demandes de projets

**Feature Branch**: `011-project-request-management` · **Created**: 2026-12-29 · **Status**: Clarifiée le 2026-12-30

**Input**: mission ÉPURE V3, section 9.

## Clarifications

### Session 2026-12-30 (réponses du propriétaire)
- Conservation → **12 mois** après la dernière activité (statut ou note), réglable. Les demandes acceptées, en cours
  ou terminées ne sont pas purgées : elles relèvent de la relation client.
- Tranches de budget → **aucune au départ** ; le champ est masqué tant que la liste est vide dans l'admin.
- E-mail public → `profile.email`, inchangé. Destinataire des notifications réglé à part.
- Identité légale → **pas encore fournie** : pages livrées, valeurs lues dans la configuration, et **formulaire fermé en
  production** tant qu'une information obligatoire manque.
- Fichiers Compose → lecture et modification autorisées, sans exécution sur la pile ni en production.

### Hypothèses (tranchées par le dépôt)
- SMTP : variables d'environnement. Vides, aucun e-mail ne part et l'admin l'indique.
- Le récapitulatif suit les 3 étapes ; chaque partie se rouvre sans perte. Rien n'est gardé dans le navigateur : recharger
  la page efface la saisie (donnée personnelle sur un poste peut-être partagé).
- Les listes de prestations et d'états sont amorcées depuis `docs/product/service-catalog.md`, modifiables dans l'admin ;
  leurs identifiants suivent les adresses `/services/…` du lot 009.
- L'accusé de réception ne reprend aucun texte saisi : le formulaire ne doit pas servir à écrire à un tiers.
- « À traiter » : Nouvelle, En cours de qualification, À contacter, Devis à préparer.
- « Transformation » : part des demandes acceptées parmi celles qui ont une issue (acceptées ou refusées) ; « — » sans issue.
  « Qualifiées » : part ayant atteint « À contacter » ou au-delà (`docs/product/vision-v3.md`).
- Accès : le pied de page mène à `/contact` et aux pages légales. L'appel à l'action du hero relève du lot 008.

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
- **FR-005**: Page de confidentialité et mentions légales publiées avant mise en production ; sans identité légale
  complète, l'API refuse les demandes en production et la page propose l'e-mail.
- **FR-006**: Conservation configurable, avec purge planifiée.
- **FR-007**: Accès réservé aux administrateurs ; export tracé, cellules protégées contre l'injection de formules.
- **FR-008**: Aucune inscription à une liste, aucun compte demandé.
- **Hors V1 (D3)** : pièces jointes (PDF, images), à ajouter avec un antivirus et un stockage privé.

## Success Criteria *(mandatory)*
- Une demande est enregistrée même si l'e-mail échoue.
- Un double clic ne crée qu'une demande.
- Parcours complet au clavier, à 360×640, dans les deux thèmes.

## À fournir avant la mise en production
Identité légale (éditeur, hébergeur), SMTP, réseau du terminateur TLS (`EDGE_TRUSTED_PROXY`), sauvegarde planifiée :
les demandes ne sont pas reconstituables. Procédure : [quickstart.md](quickstart.md).

Détails : [plan](plan.md), [données](data-model.md), [API](contracts/project-requests-api.md).
