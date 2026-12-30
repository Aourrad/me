# Mettre en ligne : référencement et mesure

## Adresse du site et Search Console

1. `/admin`, « Contenu de la home », onglet « Référencement ».
2. « Adresse publique du site » : `https://votre-domaine`, sans chemin. Vide, l'adresse de la requête sert (l'en-tête `Host`,
   que le client choisit) : la renseigner dès la mise en ligne.
3. Dans Search Console, choisir la vérification par balise HTML et coller la seule valeur `content`.
4. Enregistrer, puis soumettre `https://votre-domaine/sitemap.xml` dans Search Console.

## Mesure (facultative)

1. Ajouter au `.env` racine `UMAMI_DB_PASSWORD` (lettres et chiffres seulement, il entre dans une URL)
   et `UMAMI_APP_SECRET` (`openssl rand -hex 32`).
2. `docker compose -f docker-compose.yml -f docker-compose.prod.yml --profile stats up -d --build`
3. Le tableau de bord n'écoute que sur le serveur : `ssh -L 3001:127.0.0.1:3001 serveur`, puis
   http://localhost:3001. Identifiants initiaux `admin` / `umami` : **les changer aussitôt**.
4. Y créer le site, mettre son identifiant dans `UMAMI_WEBSITE_ID`, puis relancer la commande de l'étape 2.

Événements comptés : `projet`, `vue-rapide`, `contact`, et `formulaire-ouvert`, `-debut`, `-etape`, `-envoye`,
`-erreur` (jamais de saisie). Le profil `stats` doit figurer dans chaque
commande `up`, sinon Umami reste sur sa dernière version lancée.
