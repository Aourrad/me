# Feature Specification: Demandes fiables, antispam et disponibilité du CMS

**Feature Branch**: `014-contact-resilience` · **Created**: 2026-12-31 · **Status**: Validée (délégation)

**Input**: feuille de route V4, lot 014 (014A et 014B).

## User Scenarios & Testing *(mandatory)*

### US1 — Aucune demande légitime perdue (P1, 014A)
Aujourd'hui, un envoi rapide ou un champ piège rempli par une extension reçoit une fausse référence : le visiteur croit sa demande envoyée.
**Test indépendant** : envoyer un formulaire prérempli en moins de 3 s, puis lire la base.
1. **Given** un formulaire rempli automatiquement, **When** il part en 1 s, **Then** la demande est enregistrée et sa vraie référence affichée.
2. **Given** le champ piège rempli, **When** l'envoi part, **Then** un refus explicite s'affiche, la saisie reste, et un nouvel essai aboutit.
3. **Given** une demande enregistrée dont la réponse s'est perdue, **When** le visiteur réessaie, **Then** il obtient la même référence ; une seule demande, une seule notification.

### US2 — Robots écartés par une vérification (P1, 014A)
**Test indépendant** : activer la vérification et jouer chaque réponse du service avec un double local.
1. **Given** la vérification exigée, **When** le jeton est absent, refusé, expiré, déjà consommé, d'un autre domaine ou d'une autre action, **Then** rien n'est enregistré et le visiteur peut recommencer sans ressaisir.
2. **Given** le service injoignable ou trop lent, **When** l'envoi part, **Then** il n'est pas accepté en silence : la saisie reste, « Réessayer » et l'e-mail sont proposés.
3. **Given** une vérification exigée mais incomplètement configurée, **When** la page s'ouvre, **Then** le lien e-mail remplace le formulaire et l'administrateur lit la cause.
4. **Given** le visiteur aux premières étapes, **Then** aucun script tiers n'est chargé.

### US3 — Une fiche dépubliée ne réapparaît jamais (P1, 014B)
**Test indépendant** : dépublier une fiche embarquée, couper l'API, lire la page, l'accueil et le plan du site.
1. **Given** un CMS configuré en panne, **Then** la fiche répond 503, l'accueil ne montre aucun lien vers elle et le plan du site répond 503.
2. **Given** une installation sans CMS, **Then** les copies embarquées s'affichent comme avant.
3. **Given** le retour du CMS, **Then** les contenus publiés réapparaissent sans redémarrage.

### US4 — Une panne ne double pas l'attente (P2, 014B)
**Test indépendant** : bloquer l'API et mesurer la réponse de l'accueil.
1. **Given** une API bloquée, **Then** l'accueil répond en environ 1,5 s au lieu de 3,06 s, sans appel supplémentaire.

### Edge Cases
Double clic ; formulaire fermé pendant la saisie ; e-mail indisponible ; script tiers bloqué par le navigateur ; jeton expiré pendant la relecture ; deux envois simultanés de la même demande ; clé de test oubliée en production ; API lente mais correcte ; API vide.

## Requirements *(mandatory)*
- **FR-001** Une référence n'est renvoyée que pour une demande enregistrée.
- **FR-002** La vitesse de saisie n'est plus un motif de refus.
- **FR-003** Champ piège rempli : refus explicite et récupérable, rien d'enregistré.
- **FR-004** Même `submission_id` : une demande, une notification, même référence, sans nouvelle vérification.
- **FR-005** Vérification activable par configuration, chargée à l'étape de relecture seulement.
- **FR-006** Contrôle côté serveur avant tout nouveau dépôt : succès, domaine autorisé, action attendue, délai borné.
- **FR-007** Jeton renouvelé après expiration ou échec ; `submission_id` conservé si le contenu n'a pas changé.
- **FR-008** Service indisponible : aucun enregistrement, saisie gardée, nouvel essai et e-mail proposés.
- **FR-009** Vérification exigée et mal configurée : formulaire fermé, e-mail affiché, cause visible dans l'admin et les journaux.
- **FR-010** Ni jeton, ni secret, ni texte saisi dans les journaux ; le secret reste côté API.
- **FR-011** La page Confidentialité décrit la vérification quand elle est active.
- **FR-012** CMS configuré en panne ou illisible : aucune fiche, étude ou article issu d'une copie locale ; 503 si la page en dépend.
- **FR-013** Sans CMS configuré : copies embarquées, comportement inchangé.
- **FR-014** Le plan du site répond 503 plutôt qu'une liste incomplète.
- **FR-015** Les lectures indépendantes d'une page partent ensemble ; aucune n'est faite deux fois.

## Clarifications
### Session 2026-12-31
Grille d'analyse appliquée sans question posée (autorisation de la mission) ; décisions réversibles :
- Copie publique versionnée ou 503 ? **503.** Une copie ne peut pas savoir qu'une dépublication a précédé la panne ; seule l'absence est sûre. Contrepartie assumée : en panne, les prestations ne sont plus consultables. Remplace la décision du lot 009.
- Contenu de l'accueil en panne ? Repli embarqué conservé : il n'a pas de statut de publication et ne lie que des études publiées.
- `/services` en panne ? Page affichée avec un message et le contact, statut 503.
- Envoi rapide ? Accepté ; la limitation de débit, le champ piège et la vérification suffisent.
- Vérification par défaut ? Désactivée : aucun service externe sans configuration explicite.
- Adresse IP transmise au service par le serveur ? Non : facultative, donc non transmise.
- Clés de test ? Acceptées hors production ; en production elles ferment le formulaire (elles valident tout).
- Domaines autorisés ? `TURNSTILE_HOSTNAMES`, sinon l'hôte d'`APP_URL`.

## Success Criteria *(mandatory)*
- **SC-001** 100 % des références affichées correspondent à une demande enregistrée.
- **SC-002** Dix envois de la même demande : une ligne, une notification.
- **SC-003** Aucun des sept cas de refus ou d'indisponibilité n'enregistre ni n'efface la saisie.
- **SC-004** Fiche dépubliée puis panne : zéro occurrence dans la page, l'accueil et le plan du site.
- **SC-005** API bloquée : accueil servi en moins de 2 s (référence : environ 3 s).

## Assumptions
La clé et le secret réels seront créés par le propriétaire ; aucun essai ne contacte le service réel.
