# Demandes de fusion à ouvrir

Dans l'ordre : chaque branche part de la précédente. Ouvrir la suivante après la fusion de celle d'avant.

## 1. `014-contact-resilience` → `main`
**feat(contact): fiabiliser les envois et tenir quand le CMS est en panne**
- Un message de réussite n'apparaît que si la demande est enregistrée ; sinon la saisie est gardée et le refus expliqué.
- Vérification anti-robots Turnstile facultative, désactivée par défaut.
- CMS en panne : une fiche dépubliée ne réapparaît plus ; l'accueil interroge ses sources en parallèle.

Déploiement : variables `TURNSTILE_*` facultatives (`backend/README.md`). Aucune migration.
À vérifier : un envoi réel, puis un envoi avec Turnstile activé.

## 2. `015-navigation-memory` → `main`
**feat(navigation): revenir à l'endroit quitté et garder la saisie**
- « ← Accueil » ramène à la section quittée et rend le focus au lien utilisé.
- Un seul fondu de 320 ms, aucun en mouvement réduit.
- Une demande commencée survit à un changement de page, sans stockage dans le navigateur.

Déploiement : interface seule. À vérifier : retour depuis une fiche au téléphone et au clavier.

## 3. `016-scene-startup` → `main`
**feat(scene): signaler un démarrage lent et mieux lire les titres**
- Motif discret après 150 ms d'attente, retiré au bout de 3 s au plus.
- Particules atténuées derrière les titres.
- Corrige une image vide quand le moteur change de résolution.

Déploiement : interface seule. À vérifier : un appareil avec carte graphique, un téléphone réel.

## 4. `017-stack-security` → `main`
**feat(stack): expliquer les outils et la protection du site**
- Huit familles d'outils avec une phrase « En clair ».
- Onze mesures de protection sur la page Hébergement, avec qui les paie.

Déploiement : migration additive (`services.protection`), puis `content:import` en simulation, puis `--apply` ; `--replace=stack` pour les nouvelles cartes.
Avant : confirmer les outils et les mentions listés dans `BLOCKERS.md`.

## 5. `018-offer-seo` → `main`
**feat(accueil): s'adresser aux particuliers et aux indépendants**
- Titre, description et premier écran sans jargon.
- Trois prestations relues, toujours en brouillon ; cinq articles prêts à relire, chargés à la demande.

Déploiement : `content:import --replace=hero` après simulation ; articles : `db:seed --class=ArticleDraftSeeder --force`. Rien n'est publié.
