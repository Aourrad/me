# Feature Specification: Contenu de la home servi par le CMS (structure fixe)

**Feature Branch**: `001-home-cms`

**Created**: 2026-12-19

**Status**: Draft

**Input**: User description: "Contenu de la home servi par Laravel/Filament avec structure fixe, selon le design approuvé docs/designs/home-cms.md"

**Design de référence** : [docs/designs/home-cms.md](../../docs/designs/home-cms.md) (approuvé le 2026-12-18). Ce document décrit le *quoi*. Le contrat, la frontière code/CMS, les risques et les alternatives sont dans le design et ne sont pas recopiés ici.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Un visiteur voit le contenu édité dans le back-office (Priority: P1)

Un recruteur ouvre la home du portfolio. Les textes et listes (à propos, projets, méthode, IA, stack, colophon) proviennent du contenu édité dans le back-office. La mise en page et l'expérience 3D sont identiques à aujourd'hui. Le colophon dit que le contenu est servi par le back-office et renvoie au dépôt public.

**Why this priority**: c'est la démonstration attendue par les recruteurs, la raison d'être de la feature.

**Independent Test**: back-office en ligne avec un contenu valide, ouvrir la home puis revenir sur `/` depuis un article : les deux affichages montrent le contenu du back-office et l'indicateur de source vaut « cms ».

**Acceptance Scenarios**:

1. **Given** un contenu valide dans le back-office, **When** un visiteur ouvre la home, **Then** tous les textes de la colonne « Vient du CMS » du design apparaissent dans la page servie par le serveur, et l'indicateur vaut `cms`.
2. **Given** le même contenu, **When** le visiteur va sur un article puis revient sur la home, **Then** il voit toujours le contenu du back-office et l'indicateur vaut `cms`.
3. **Given** la page affichée, **When** on compare la structure à celle d'avant la feature, **Then** l'ordre et les identifiants des sections sont inchangés.

---

### User Story 2 - Le propriétaire modifie la home dans le back-office (Priority: P2)

Le propriétaire se connecte au back-office, ouvre « Contenu de la home » et modifie un texte ou une liste. Il ne peut ni ajouter, ni supprimer, ni réordonner de section. Le formulaire refuse tout contenu que le site rejetterait. La visite suivante montre la modification sans redéploiement.

**Why this priority**: sans édition sûre, le contenu ne peut pas vivre dans le back-office ; vient après P1 car un contenu initial semé suffit à la démonstration.

**Independent Test**: modifier la description d'un projet, enregistrer, recharger la home ; tenter un lien `javascript:` ou une quatrième étape et constater le refus.

**Acceptance Scenarios**:

1. **Given** le propriétaire connecté, **When** il modifie un texte valide et enregistre, **Then** la visite suivante de la home affiche le nouveau texte.
2. **Given** le formulaire, **When** il saisit un texte trop long, un lien interdit (`javascript:`, `http:`, `//…`), une étiquette en double ou un nombre d'éléments hors bornes, **Then** l'enregistrement est refusé avec un message sur le champ concerné.
3. **Given** la liste générique des pages du back-office, **When** il l'ouvre, **Then** la page d'accueil n'y apparaît pas.

---

### User Story 3 - La home reste lisible quand le back-office est indisponible (Priority: P2)

Si le back-office est en panne, trop lent ou renvoie un contenu invalide, la home affiche le contenu embarqué, sans aucune erreur visible. L'indicateur signale le repli et un journal en donne la raison.

**Why this priority**: une erreur visible devant un recruteur annulerait le bénéfice de P1.

**Independent Test**: couper le back-office (ou renvoyer un contenu invalide) et ouvrir la home : contenu embarqué, indicateur `fallback`, raison dans le journal et avec `?debug`.

**Acceptance Scenarios**:

1. **Given** le back-office ne répond pas, **When** un visiteur ouvre la home, **Then** la page s'affiche avec le contenu embarqué, l'attente ajoutée ne dépasse pas 1,5 s, et l'indicateur vaut `fallback`.
2. **Given** le back-office renvoie un contenu invalide, **When** un visiteur ouvre la home, **Then** tout le contenu embarqué est affiché (jamais un mélange) et la raison `invalid` est journalisée.

---

### User Story 4 - Le développeur travaille et teste sans back-office (Priority: P3)

Sans aucune adresse de back-office configurée, la home utilise le contenu embarqué sans appel réseau et l'indicateur vaut `static`. La CI vérifie à chaque push que le contenu embarqué, les règles du formulaire et la garde du site appliquent le même contrat.

**Why this priority**: protège les P1–P3 contre les régressions, sans valeur visible pour un visiteur.

**Independent Test**: lancer le serveur de dev et la suite de tests sans configuration de back-office ; introduire une variante invalide dans le contenu embarqué et constater l'échec de la CI.

**Acceptance Scenarios**:

1. **Given** aucune adresse configurée, **When** la home est rendue, **Then** aucun appel n'est fait et l'indicateur vaut `static`.
2. **Given** une modification qui rend le contenu embarqué, le contenu semé ou les règles du formulaire non conformes, **When** elle est poussée, **Then** la CI échoue avant toute fusion.

### Edge Cases

- Adresse publique vide en production (« même origine ») : la navigation côté client appelle le back-office sur le même domaine, elle ne passe pas en `static`.
- Le back-office n'a pas encore de contenu pour la home : réponse « introuvable », traitée comme un repli.
- Champ optionnel laissé vide dans le formulaire : il est retiré, jamais enregistré comme valeur vide.
- Contenu contenant du HTML : affiché tel quel, jamais interprété.
- Le contenu semé ne doit jamais écraser une modification faite dans le back-office.
- Retour arrière de la migration : perte des éditions, à exporter avant.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Le site MUST afficher sur la home le contenu du back-office pour chaque champ de la colonne « Vient du CMS » du design, au premier rendu serveur comme en navigation côté client.
- **FR-002**: L'ordre, les identifiants et les réglages liés aux sections (formes 3D, décalage, atterrissage de la nav, menu, sticky) MUST rester définis dans le code et inchangés.
- **FR-003**: L'identité (nom, rôle, liens), le SEO et la section d'en-tête MUST rester définis dans le code.
- **FR-004**: Le back-office MUST exposer une lecture publique du contenu de la home conforme au contrat du design, et répondre « introuvable » si ce contenu n'existe pas.
- **FR-005**: Le back-office MUST offrir un formulaire « Contenu de la home » à champs fixes : une partie par section, aucun ajout, suppression ni réordonnancement de section, exactement 3 étapes de méthode, listes bornées.
- **FR-006**: Le formulaire et le site MUST appliquer les mêmes règles : longueurs, nombres d'éléments, étiquettes `k` uniques par liste, liens limités à `https://…`, `/…` (sans `//`) ou `#…`, images limitées aux chemins locaux, aucune valeur vide.
- **FR-007**: Le formulaire MUST normaliser ce qu'il enregistre (listes ordonnées, champs vides retirés).
- **FR-008**: Le site MUST afficher tout le contenu embarqué si le back-office est en erreur, injoignable, invalide ou répond en plus de 1,5 s, sans nouvel essai et sans erreur visible.
- **FR-009**: Le site MUST exposer la source du contenu affiché (`cms`, `fallback`, `static`) dans le colophon et sous forme d'attribut lisible par les tests ; `static` uniquement quand le CMS n'est pas activé pour l'environnement (développement local, CI), jamais en production même si l'adresse publique est vide (même origine).
- **FR-010**: Chaque repli MUST produire un avertissement journalisé avec sa raison (`timeout`, `http`, `network`, `invalid`) et sa durée ; la raison MUST être visible avec le drapeau `?debug`.
- **FR-011**: Le colophon MUST décrire l'architecture, afficher un lien vers le dépôt public et ne jamais affirmer une source contraire à l'indicateur.
- **FR-012**: Les textes MUST être affichés comme du texte, jamais interprétés comme du HTML.
- **FR-013**: La page d'accueil MUST être absente de la liste générique des pages du back-office, et l'exemple semé par l'ancien chemin MUST utiliser un autre identifiant.
- **FR-014**: Le contenu initial MUST être semé depuis le même contenu que le contenu embarqué, uniquement si aucun contenu n'existe.
- **FR-015**: Une CI MUST lancer à chaque push la vérification de types, les tests unitaires, les tests de bout en bout (sans back-office) et les tests du back-office ; elle MUST vérifier que le contenu embarqué et une liste partagée de variantes invalides sont respectivement acceptés et rejetés par le site et par le back-office, et que les copies de ces contenus sont identiques.
- **FR-016**: L'ancien chemin générique (pages à blocs) MUST rester fonctionnel et être documenté comme ne servant pas la home.
- **FR-017**: La CI MUST utiliser la dernière version de l'outil de tests de bout en bout du projet (demande utilisateur du 2026-12-19).

### Key Entities

- **Contenu de la home** : un objet par section éditable (à propos, projets, méthode, IA, stack, colophon) ; champs et bornes définis dans le contrat du design.
- **Variantes invalides** : liste partagée de contenus qui doivent tous être rejetés, par le site comme par le back-office.
- **Source du contenu** : état affiché parmi `cms`, `fallback`, `static`, avec une raison en cas de repli.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Avec le back-office disponible, 100 % des textes éditables de la home viennent du back-office, au premier chargement comme après une navigation interne.
- **SC-002**: Une modification enregistrée dans le back-office est visible à la visite suivante, sans redéploiement.
- **SC-003**: Back-office coupé, la home s'affiche sans erreur visible et l'attente ajoutée ne dépasse pas 1,5 s.
- **SC-004**: 100 % des variantes invalides de la liste partagée sont refusées par le formulaire et par le site.
- **SC-005**: Une régression du contrat ou de la structure fait échouer la CI avant toute fusion.
- **SC-006**: Les parcours existants (défilement, menu, mouvement réduit) passent sans changement de comportement.

## Assumptions

- Le propriétaire est le seul éditeur ; un seul compte d'administration.
- Le back-office est déployé en production derrière le même domaine (`docker-compose.prod.yml`).
- Le délai de 1,5 s et les bornes des nœuds IA (3 à 6) sont à confirmer pendant le plan.
- Pas de cache, ni côté site ni côté back-office ; pas de mécanisme de dernier contenu valide (compromis accepté, voir Risques du design).
- Le même défaut d'adresse publique dans le chemin des articles est hors périmètre.
- L'outil de tests de bout en bout du projet est Playwright ; « dernière version » au moment de l'implémentation.
