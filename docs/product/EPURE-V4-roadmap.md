# ÉPURE V4 — Feuille de route et brief pour Claude Code

Référence de départ : Aourrad/me, main 59de632, lots 001 à 013. Vérifier la branche et les numéros libres avant de créer une spécification. Ce document est un brief produit à déposer dans docs/product/EPURE-V4-roadmap.md. Les textes proposés restent modifiables avant publication.

## Mission

Fais en sorte qu’un particulier puisse découvrir un service, examiner un exemple, retrouver sa place sur l’accueil et déposer une demande fiable. Préserve l’identité graphique actuelle, le SSR Nuxt, le rendu sans WebGL, le clavier, les thèmes, les contrats CMS, Filament, les tests et la sobriété des données collectées.

Commence par lire CLAUDE.md, HANDOFF.md, la constitution, les spécifications concernées et les scripts réellement disponibles. Relève les changements depuis le commit de référence et les travaux locaux. Réutilise les mécanismes en place. Ne réinitialise pas de base, ne publie pas de brouillons et n’envoie aucun e-mail réel pendant les tests. Aucun push ni déploiement sans accord.

## Ordre et périmètre

| Lot suggéré | Résultat attendu | Dépendances |
|---|---|---|
| 014 | Demandes fiables, antispam et disponibilité CMS | En premier |
| 015 | Transitions et retour contextuel vers l’accueil | Après référence de tests |
| 016 | Indicateur de démarrage WebGL non bloquant | Après 015 |
| 017 | Stack enrichie et accompagnement sécurité | Après décision sur le contrat CMS |
| 018 | Offre grand public et SEO | Après 017 |
| 019 | Galerie de concepts et identité visuelle | Après validation des contenus |
| 020 | Configurateur de projet | Après 014 et catalogue stabilisé |
| 021 | Offres de maintenance | Après 017 et 018 |
| 022 | Pièces jointes privées | Après 014 et choix du stockage |
| 023 | Rendez-vous | Après 014 et choix de l’agenda |
| 024 | Assistant IA d’orientation | Après catalogue et FAQ validés |
| 025 | Démonstrations IA interactives | Indépendant de 024 si scénarios locaux |
| 026 | Internationalisation FR/EN | Après stabilisation éditoriale |

Chaque lot correspond à une branche et une PR. Si le prochain numéro est occupé, décaler les suivants et tenir une correspondance dans le plan. Les numéros ne sont pas des obligations de calendrier.

## 014 — Contact, antispam et résilience

### 014A — Ne perdre aucune demande légitime

Examiner app/components/contact/ProjectForm.vue, shared/projectRequest.ts, le contrôleur ProjectRequestController, StoreProjectRequest, AppServiceProvider et les tests. L’implémentation actuelle peut répondre 201 avec une référence sans avoir persisté la demande. Ne jamais présenter cela comme un succès à un visiteur légitime. Une saisie rapide ou l’autoremplissage ne doivent pas suffire à rejeter une personne. Choisir une vérification complémentaire ou un refus explicite et récupérable. Aucune fausse référence.

- Conserver les protections existantes utiles, la limitation de débit et l’identifiant submission_id. Distinguer une tentative technique du dépôt logique. Une demande enregistrée doit rester unique, même si sa réponse est perdue puis l’envoi relancé. Ne pas doubler les notifications.
- Ajouter Cloudflare Turnstile en mode géré, activable par configuration. Consulter https://developers.cloudflare.com/turnstile/get-started/server-side-validation/ avant implémentation. Charger le script uniquement sur le formulaire ouvert. Préparer la vérification à la dernière étape pour éviter l’expiration pendant la rédaction.
- Clé publique côté Nuxt, secret uniquement côté Laravel. Ajouter des exemples vides aux fichiers de configuration et documenter leur transmission par Docker Compose. Si la protection est exigée et mal configurée, désactiver l’envoi, afficher un moyen de contact alternatif et signaler la cause à l’administrateur.
- Valider côté Laravel via Siteverify avant tout nouveau dépôt. Vérifier succès, domaine autorisé et action attendue. Définir délai et gestion des erreurs. Un jeton expire après cinq minutes et ne sert qu’une fois. Renouveler le jeton après expiration ou échec, conserver le même submission_id pour une relance inchangée. Ne jamais journaliser jeton, secret ou contenu libre.
- En cas d’indisponibilité, ne pas ouvrir silencieusement le formulaire aux robots. Préserver la saisie en mémoire, proposer Réessayer et un contact e-mail. Garder un parcours clavier accessible. Adapter les informations de confidentialité et la politique de chargement des scripts si nécessaire. Ne pas activer de service externe en production sans configuration explicite.
- Tests avec doubles locaux : jeton valide, refusé, expiré, déjà consommé, domaine ou action inattendu, délai dépassé, configuration incomplète, double clic, réponse perdue après écriture, autoremplissage rapide, formulaire fermé, e-mail indisponible. Vérifier la persistance réelle en base de test, la référence retournée et les notifications. Utiliser uniquement des clés de test pour les essais d’intégration.

### 014B — Respecter les dépublications et limiter l’attente

Reproduire le cas observé dans shared/cmsList.ts et server/routes/sitemap.xml.ts. Dépublier une fiche initialement embarquée puis simuler une panne. La fiche ne doit plus réapparaître dans la page, les liens ou le sitemap. Définir une copie publique versionnée et invalidée lors de la publication et de la dépublication, ou retourner 503 en cas d’incertitude. Préserver une distinction entre installation volontairement sans CMS et panne d’un CMS configuré. Ne jamais servir de brouillon.

Mesurer les requêtes de l’accueil. L’audit a relevé environ 3,06 s en cas d’API bloquée, avec deux attentes successives de 1,5 s. Paralléliser les lectures indépendantes dans un contexte Nuxt valide ou partager un budget de temps global. Viser environ 1,5 s d’attente cumulée côté API sans doubler les appels. Vérifier API rapide, en panne, lente, vide et retour à la normale. Préserver les statuts du Journal et le rendu serveur.

## 015 — Transition de page et mémoire de navigation

### Parcours de référence

Le visiteur arrive dans Réalisations, ouvre une fiche, consulte l’étude, puis passe par un service. « ← Accueil » doit le ramener à la carte d’origine. Un accès direct à une page interne sans origine connue revient en haut de l’accueil. Le bouton Précédent du navigateur garde son comportement habituel.

- Remplacer le libellé de navigation « ← ÉPURE » par « ← Accueil » dans app/components/ui/PageShell.vue, app/pages/articles/index.vue et app/pages/articles/[slug].vue. Auditer les autres liens de retour, y compris les fils d’Ariane. Conserver la marque ÉPURE dans les contenus, le nom du projet, les métadonnées et les mentions.
- Créer un composant commun de retour et une logique unique de mémorisation. Conserver dans l’onglet l’origine utile de l’accueil, son ancre, le déclencheur stable, la progression relative dans la section et une position de secours. Ne pas stocker les données du formulaire. Ne pas écraser cette origine lors des navigations entre pages internes. Effacer l’état obsolète. Un lien explicite vers une ancre doit rester prioritaire.
- Pour Précédent/Suivant, respecter la position sauvegardée par le navigateur ou le routeur. Pour « Accueil », gérer les ancres réelles du projet. Services est une page distincte. Un départ depuis une fenêtre de projet doit restaurer la carte, sans rouvrir automatiquement la fenêtre. Si l’élément n’existe plus, restaurer la section puis, à défaut, le haut.
- Coordonner la restauration avec le montage, les polices, les hauteurs épinglées, Lenis et le contenu du CMS. Une seule restauration sans balayage visible depuis le haut. Replacer le focus sans second saut. Interrompre la restauration si l’utilisateur reprend le contrôle.
- Nuxt active déjà View Transitions et un repli Vue. Examiner nuxt.config.ts, app/plugins/page-transition.client.ts et app/assets/css/main.css. Un seul effet par changement de page. Point de départ : fondu croisé 280 à 360 ms, décalage vertical de 4 à 8 px maximum, sans écran blanc, flou lourd ni pause artificielle. Pas de transition de page pour les ancres seules ou liens externes. Préférences de mouvement réduit respectées.
- Tests : retour depuis À propos, projet, IA, service, Journal et Contact, deux pages intermédiaires, ouverture directe, actualisation, changement de largeur, navigation rapide, clavier, Précédent/Suivant. Mesurer l’écart de position à taille constante et vérifier le focus. Ne pas effacer un brouillon de formulaire par une navigation involontaire.

## 016 — Démarrage du moteur de particules

Créer un indicateur graphique intégré au calque 3D. Sur le fond du thème actif, quelques points reprennent la couleur et la trame du nuage. Ils se rapprochent doucement puis se fondent dans les premières particules rendues. Aucun écran plein, faux pourcentage ou délai minimum. Ne pas masquer le nom, les liens ou le bouton principal.

- Préserver le chargement différé de Three.js. Distinguer import du module, création du contexte et première image effectivement rendue dans useExperience.ts.
- Montrer le motif uniquement si le premier rendu tarde, seuil initial 150 ms. Fondu de sortie de 180 à 250 ms. Si le moteur est prêt avant le seuil, aucun flash. Ne pas rejouer le motif lors d’un retour à l’accueil dans le même onglet.
- Sans WebGL, en cas d’erreur ou au-delà de 3 s, retirer l’indicateur et laisser un fond sobre. Nettoyer événements et temporisations au démontage. Aucun mouvement en mode réduit. Éviter toute annonce répétitive aux lecteurs d’écran.
- Atténuer localement les particules derrière le texte et les actions, surtout en thème clair et sur mobile. Garder la signature visuelle hors des zones de lecture.
- Vérifier cache chaud/froid, réseau et CPU ralentis, WebGL absent, navigation avant chargement, retour depuis /contact, thèmes et mouvement réduit. Comparer LCP, CLS et JS initial avant/après, sans présenter les mesures de laboratoire comme des données terrain.

## 017 — Stack et sécurité accessibles

La home contient 6 cartes, maximum 8 dans shared/homeContent.ts, backend/app/Support/HomeContentRules.php et backend/app/Filament/Pages/HomeContent.php. Proposition : garder 8 cartes sur l’accueil. Utiliser le champ « En clair » et la page infrastructure pour approfondir. Ne pas perdre les technologies existantes. Vérifier longueurs, rendu et nombre de lignes.

| Carte | En clair |
|---|---|
| Vue / Nuxt / React | Construire les écrans et les interactions de votre application. |
| Laravel / Node.js | Relier vos écrans aux données et aux services dont vous avez besoin. |
| Rust | Développer des outils ou des composants pour les traitements exigeants. |
| GitHub / GitLab CI/CD | Suivre les versions du code et automatiser les vérifications avant publication. |
| Docker / Kubernetes | Déployer une application dans un environnement reproductible et adapté à sa charge. |
| Ansible / Terraform | Décrire la configuration pour pouvoir reconstruire l’infrastructure. |
| Keycloak / VPN | Gérer les connexions et réserver certains accès à un réseau privé. |
| Cloudflare / DNS / WAF | Relier le domaine au site et filtrer une partie du trafic indésirable. |

La carte Keycloak / VPN regroupe deux fonctions distinctes à expliquer. Confirmer le niveau d’expérience en Rust et Cloudflare avant toute affirmation publique. Ne pas présenter ces outils comme des références clients ou comme l’infrastructure effective d’ÉPURE sans preuve.

Sur /services/infrastructure-hebergement, ajouter « Protéger votre site et vos données ». Expliquer concrètement les domaines, le DNS, le renouvellement des certificats HTTPS/TLS, le WAF Cloudflare, le filtrage des robots, la surveillance des avis CVE, la priorisation des correctifs, le MFA, le VPN, le chiffrement des échanges et des sauvegardes, la gestion des clés et les tests de restauration. Distinguer ce qui est inclus, optionnel, facturé par un tiers ou soumis à étude. Préférer « chiffrement » pour les données et « estimation budgétaire » pour le coût du projet. Ne promettre aucune sécurité absolue.

Si le propriétaire veut une carte par technologie, proposer un catalogue filtrable séparé. Pour toute extension du contrat, synchroniser validation TS, Laravel, Filament, fixtures, migrations non destructives et tests. La sélection individuelle au survol, au clic, au clavier et au toucher reste obligatoire. Conserver les six temps SYS.MAP. Sur une base existante, prévisualiser les changements et sauvegarder une révision avant application.

## 018 à 026 — Suite commerciale

- **018 — Offre et SEO.** Aligner l’accroche, le titre et la description SEO sur les particuliers, les indépendants et les projets personnels. Présenter les bénéfices avant le jargon. Relire les trois prestations en brouillon, application mobile, e-commerce et identité visuelle. Ne les publier qu’après validation. Préparer cinq articles utiles et relier chaque contenu à un service.
- **019 — Galerie.** Concepts originaux de site d’artisan, restaurant, boutique, association, photographe et coach. Commencer par deux cas complets. Marquer chaque concept comme tel. Montrer identité, maquette et usage mobile, avec un bouton « J’ai un projet similaire ».
- **020 — Configurateur.** Questions courtes, embranchements déterministes, synthèse modifiable et transfert sans ressaisie vers le formulaire. Inclure architecture, hébergement, identité visuelle et accompagnement IA. Aucun devis fictif.
- **021 — Maintenance.** Décrire mise en ligne, surveillance, sauvegardes, tests de restauration, mises à jour et évolutions. Séparer coût initial et coûts récurrents. Faire valider tarifs, périmètres et disponibilités.
- **022 — Documents.** Pièces jointes privées, contrôles de format et de taille, quarantaine, analyse antivirus, accès autorisé et purge. Aucun transfert automatique à une IA.
- **023 — Rendez-vous.** Choix du créneau, confirmation, annulation et fuseaux horaires. Éviter toute réservation en double et conserver l’alternative e-mail.
- **024 — Assistant.** Réponses basées sur le catalogue et la FAQ publics, références aux pages, coût plafonné, passage à un humain si incertain.
- **025 — Démonstrations.** Création d’identité visuelle, lecture d’un document fictif, automatisation avec validation humaine. Signaler les simulations. Ne demander aucune donnée personnelle.
- **026 — FR/EN.** Contenu localisé, URL, métadonnées et liens de langue. Pas de page traduite vide ni de publication automatique.

## Validation et consigne de départ

Pour chaque lot, suivre les conventions Spec Kit du dépôt : spécification, clarifications réellement nécessaires, plan, tâches, analyse, implémentation et revue. Établir la référence avant modification. Exécuter npm run typecheck, npm test, npm run build, puis les tests Playwright pertinents et la suite complète avant fusion. Exécuter les tests Laravel sur une base de test isolée dès qu’un contrat ou le backend est concerné. Mesurer les deux thèmes en 360×640, 390×844, 1280×720 et 1440×900. Vérifier navigation clavier, tactile, mouvement réduit et absence de WebGL. Aucun contournement de test pour masquer un défaut.

Pour le premier lancement, auditer le dernier main, relever les écarts et produire la spécification du lot 014 uniquement. Découper 014A et 014B en tâches indépendantes. Présenter les choix bloquants, les fichiers concernés et les tests d’acceptation. Attendre la validation du plan avant de modifier le code applicatif. À la fin de chaque lot, résumer résultats, limites et configuration requise, puis ouvrir le lot suivant après revue.
