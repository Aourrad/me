# ÉPURE — Backend CMS & environnement Docker

API de contenu + administration **CMS** pour la landing/journal ÉPURE.
Stack : **Laravel 12**, **Filament 3** (admin), **PHP 8.4**, **PostgreSQL 16**, le tout
**dockerisé** (dev + prod). Le frontend Nuxt consomme l'API et **retombe sur un
contenu mock** si aucun backend n'est configuré — donc zéro couplage dur.

---

## Architecture

```
┌────────────┐      HTTP        ┌──────────────┐   FastCGI   ┌───────────┐
│  Nuxt SSR  │ ───────────────▶ │  nginx (api) │ ──────────▶ │ php-fpm    │
│  (web)     │ ◀─────────────── │              │             │ Laravel    │
└────────────┘   JSON /api/v1   └──────────────┘             │ + Filament │
      ▲                                                       └─────┬─────┘
      │ navigateur                                                  │ PDO
      │                                                       ┌─────▼─────┐
   utilisateur ◀────────── /admin (Filament) ────────────────│ PostgreSQL │
                                                              └───────────┘
```

- **Dev** : services séparés — `web` (3000), `api-nginx` (8000, dont `/admin`),
  `db` (5432), `adminer` (8080). Hot reload des deux côtés.
- **Prod** : un **edge** nginx (:80) donne une **origine unique** : `/api`,
  `/admin`, `/storage` → Laravel ; le reste → Nuxt. Images immuables, opcache,
  autoload optimisé.

## Modèle de contenu

Deux entités, éditées via Filament, exposées en lecture par l'API.

| Table      | Rôle                        | Champs clés |
|------------|-----------------------------|-------------|
| `articles` | Journal (page de lecture)   | slug, kicker, title, excerpt, author, reading_time, cover_tone/label, **blocks (JSON)**, status, published_at |
| `pages`    | Sections de la landing      | slug, title, seo (JSON), **blocks (JSON)** |

Les **blocs** sont stockés au format Filament Builder `[{ type, data }]` et
**aplatis** par les API Resources vers l'union attendue par le frontend
(`{ type, ...champs }`), avec résolution des chemins média en URLs absolues.

### Images

- **Couverture d'article** : gérée par **spatie/laravel-medialibrary**
  (collection `cover`, conversions **webp** `thumb` 720×450 et `hero` ≤1600).
  L'API expose `cover.src` (conversion) ou `null` → le frontend retombe alors
  sur le placeholder aurora (teinte). Champ `SpatieMediaLibraryFileUpload` dans
  l'admin.
- **Images dans les blocs** (`image` / `gallery`) : `FileUpload` sur le disque
  `public` (les blocs sont du JSON, un mapping medialibrary↔bloc serait
  artificiel). URLs résolues en absolu (`APP_URL/storage/...`).

Les conversions sont immédiates (`nonQueued`) : elles ne dépendent pas du service `worker`. Nécessite l'extension **GD** (présente dans l'image PHP).

Types de blocs d'article (miroir du `BlockRenderer` Nuxt) :
`heading` · `paragraph` · `quote` · `list` · `image` · `gallery` · `schema` · `prototype`.

## Contrat d'API (public)

| Méthode | Route                         | Réponse |
|---------|-------------------------------|---------|
| GET     | `/api/v1/articles`            | Liste (cartes, sans blocs) |
| GET     | `/api/v1/articles/{slug}`     | Article complet (blocs) — 404 si absent/non publié |
| GET     | `/api/v1/pages/{slug}`        | Page (seo + blocs) |
| GET     | `/api/v1/home`                | Contenu de la home (structure fixe, `shared/homeContent.ts`) |
| GET     | `/api/v1/project-requests/form` | Choix, bornes et ouverture du formulaire, identité légale |
| POST    | `/api/v1/project-requests`    | Dépôt d'une demande (seule écriture publique, limitée par IP) |

Réponses **non enveloppées** (`JsonResource::withoutWrapping()`) → JSON 1:1 avec
l'interface `Article` du frontend.

## Démarrage (dev)

Depuis la **racine du repo** (le `Makefile` et les `docker-compose*.yml` y sont) :

```bash
make setup      # build + up + migrate + seed
# ou :
docker compose up -d --build
docker compose exec api php artisan migrate --seed --force
```

- Frontend  : http://localhost:3000
- Admin CMS  : http://localhost:8000/admin  → `admin@epure.studio` / `password`
- API        : http://localhost:8000/api/v1/articles
- E-mails    : http://localhost:8025  (Mailpit, rien ne sort du poste)
- Adminer    : http://localhost:8080  (serveur `db`, user/pass `epure`/`secret`)

Le frontend n'utilise l'API que si `NUXT_PUBLIC_API_BASE` est défini (c'est le cas
dans `docker-compose.yml`). En dehors de Docker, `npm run dev` garde le contenu mock.

## Commandes utiles (`make help`)

```
make up | down | logs | setup
make migrate | seed | fresh | key | admin | shell | psql
make prod-up | prod-down | prod-migrate | prod-seed | prod-backup
```

## Production

Les secrets vont dans un fichier `.env` **à la racine du dépôt** (à côté des
`docker-compose*.yml`), ignoré par git : ne jamais le committer. Compose le lit à
chaque commande `make prod-*`.

```bash
# .env (racine)
APP_URL=https://votre-domaine
APP_KEY=base64:…          # une seule fois : echo "base64:$(openssl rand -base64 32)"
DB_PASSWORD=…             # ex. openssl rand -hex 24
ADMIN_EMAIL=vous@votre-domaine
ADMIN_PASSWORD=…          # pour le seed
ADMIN_EMAILS=             # facultatif
```

```bash
chmod 600 .env
make prod-up
docker compose -f docker-compose.yml -f docker-compose.prod.yml exec api \
  php artisan migrate --seed --force
```

| Variable         | Rôle |
|------------------|------|
| `APP_KEY`        | **obligatoire** : chiffre sessions et cookies ; la garder d'un déploiement à l'autre |
| `DB_PASSWORD`    | **obligatoire** : mot de passe PostgreSQL |
| `ADMIN_EMAIL`    | **obligatoire** : compte créé au seed, autorisé sur `/admin` |
| `ADMIN_PASSWORD` | obligatoire au seed, qui échoue s'il est vide ou vaut `password` |
| `ADMIN_EMAILS`   | autres comptes autorisés sur `/admin`, séparés par des virgules |
| `SESSION_SECURE_COOKIE` | `true` par défaut ; `false` seulement pour un essai en HTTP hors `localhost` |

PostgreSQL ne lit `DB_PASSWORD` qu'à la création du volume `pgdata` : sur une base
existante, changer d'abord le mot de passe dans PostgreSQL
(`make psql`, puis `\password epure`). Le `.env` racine s'applique aussi à la
stack de dev.

Le seed ne modifie jamais un compte existant : sur une base déjà semée avec
`password`, changer ce mot de passe.

En production, le seed ne crée que le compte admin et, si la base n'en a pas, le
contenu de la home : ni article ni page de démonstration. Hors production, `db:seed`
écrase les articles de démo et la page `exemple`, éditions comprises. Une base de
production semée auparavant garde ses articles de démo : les supprimer dans l'admin,
rien ne le fait automatiquement.

### Faire évoluer le contenu de la home

Après une mise à jour qui ajoute des champs :

```bash
docker compose -f docker-compose.yml -f docker-compose.prod.yml exec api php artisan content:import           # simulation
docker compose -f docker-compose.yml -f docker-compose.prod.yml exec api php artisan content:import --apply
```

La commande n'ajoute que les champs absents (`faq`, `about.skills`, `detail` des
projets, `plain` de la stack) et ne remplace rien. Relire la simulation : une section
supprimée volontairement y réapparaît. Chaque écriture (admin, import, restauration)
conserve la version remplacée ; « Contenu de la home » → « Restaurer une version »
(les 50 dernières).

La Stack garde ses cartes actuelles : `content:import --replace=stack` montre leur remplacement
(retouches comprises), `--apply` l'écrit. L'import remplit aussi les mesures de protection des
prestations qui n'en ont jamais eu (`services.protection` à `null`) ; une liste vidée dans l'admin
reste vide. Ne pas modifier une prestation dans l'admin pendant l'import.

L'introduction du premier écran se met à jour de la même façon, retouches écrasées mais restaurables :

```bash
docker compose -f docker-compose.yml -f docker-compose.prod.yml exec api php artisan content:import --replace=hero           # simulation
docker compose -f docker-compose.yml -f docker-compose.prod.yml exec api php artisan content:import --replace=hero --apply
```

### Charger les cinq articles à relire

```bash
docker compose -f docker-compose.yml -f docker-compose.prod.yml exec api php artisan db:seed --class=ArticleDraftSeeder --force
```

Ajoute à « Journal » cinq brouillons sans date, invisibles sur le site. Relancer la commande ne modifie aucun
article présent, mais recrée un brouillon supprimé. `--force` est exigé par Laravel en production.

Les prestations en brouillon (boutique, application mobile, identité visuelle) ne sont créées qu'à l'installation :
sur une base existante, reprendre à la main les corrections de `database/data/services-drafts.json`.

Un compte créé par `make admin` doit figurer dans `ADMIN_EMAILS`.

Tout passe par l'**edge** (:80). Points de vigilance prod :
- le code est servi par l'image (`make prod-up` suffit à déployer) ; seuls
  `storage/app` (volume `backend_storage`) et la base persistent ;
- `opcache.validate_timestamps` reste à `1` (`docker/php/php.ini`, commun au dev
  et à la prod) ;
- placer un TLS devant l'edge (Traefik/Caddy/hébergeur). Le terminateur doit
  envoyer `X-Forwarded-Proto: https` et conserver `Host` ; l'edge le transmet
  (sinon il annonce son propre schéma) et Laravel génère des URL `https`.
  Régler aussi `APP_URL=https://…`. L'en-tête étant cru tel quel, ne pas exposer
  le port de l'edge à côté du terminateur. L'IP du visiteur n'est
  lue dans `X-Forwarded-For` que si la connexion vient de `EDGE_TRUSTED_PROXY` (ci-dessous) ;
  sinon les limites de connexion et d'envoi sont communes à tous les visiteurs.

### Demandes de projets

`/contact` enregistre les demandes dans la base ; elles se traitent dans `/admin`. En production, le
formulaire reste **fermé** (lien e-mail à la place) tant qu'une variable `LEGAL_*` obligatoire manque.

| Variable | Rôle |
|---|---|
| `LEGAL_NAME`, `LEGAL_STATUS`, `LEGAL_SIRET`, `LEGAL_ADDRESS`, `LEGAL_PHONE` | éditeur, publié sur `/mentions-legales` |
| `LEGAL_HOST_NAME`, `LEGAL_HOST_ADDRESS`, `LEGAL_HOST_PHONE` | hébergeur, même page |
| `LEGAL_VAT` | numéro de TVA, facultatif |
| `EDGE_TRUSTED_PROXY` | **obligatoire** : adresse ou réseau (CIDR) d'où le terminateur TLS joint l'edge ; `127.0.0.1` sans terminateur |
| `MAIL_HOST`, `MAIL_PORT` (465), `MAIL_USERNAME`, `MAIL_PASSWORD` | serveur SMTP ; sans `MAIL_HOST` ou `MAIL_FROM_ADDRESS`, aucun e-mail ne part |
| `MAIL_FROM_ADDRESS`, `MAIL_FROM_NAME` | expéditeur, sur un domaine que le SMTP autorise |
| `CONTACT_NOTIFY_TO` | destinataire des notifications, `ADMIN_EMAIL` par défaut |
| `TURNSTILE_ENABLED` | `true` : vérification anti-robots Cloudflare exigée à l'envoi ; `false` par défaut |
| `TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | clés du widget (mode « Managed ») ; le secret ne va qu'à l'API |
| `TURNSTILE_HOSTNAMES` | domaines acceptés, séparés par des virgules ; vide : hôte d'`APP_URL` |
| `CONTACT_RETENTION_MONTHS` | purge après ce nombre de mois sans activité, 12 par défaut |

- **IP du visiteur** : ne mettre dans `EDGE_TRUSTED_PROXY` que le terminateur. Contrôle : les journaux du service
  `edge` doivent montrer les adresses des visiteurs, pas celle du terminateur.
- **Vérification anti-robots** : exigée mais incomplète, ou avec une clé de test en production, elle ferme le formulaire ;
  la cause s'affiche en haut de la liste des demandes. Les pannes du service y apparaissent aussi pendant un jour. Pour
  l'arrêter, retirer `TURNSTILE_ENABLED`.
- **Purge** : le service `scheduler` la lance chaque jour. Les demandes « Acceptée », « En cours » et « Terminée » sont
  gardées, même archivées ensuite.
- **E-mails** : le service `worker` les envoie, avec 4 essais sur un peu plus d'une heure. L'échec se voit dans la liste. Accusés de réception : 3 par jour et par
  adresse, 50 par jour en tout (anti-abus) ; au-delà, la demande reste enregistrée et notifiée.
- **Sauvegarde** : les demandes ne sont pas reconstituables. `make prod-backup` écrit une archive dans `backups/` ; la
  planifier (cron de l'hôte), la copier hors du serveur, et effacer les archives plus vieilles que la durée de
  conservation. Elle se restaure avec `pg_restore` : l'essayer une fois sur une base vide.

Ancienne installation avec le volume `backend_code` : copier **avant** de le
supprimer ses fichiers envoyés vers le nouveau volume, et reprendre son `APP_KEY` :

```bash
docker run --rm -v epure_backend_code:/old -v epure_backend_storage:/new alpine \
  cp -a /old/storage/app/. /new/
docker run --rm -v epure_backend_code:/old alpine grep '^APP_KEY=' /old/.env
```

## Notes d'installation

Ce dossier est un **squelette Laravel 12 “slim”** + le code métier. Les vendors
sont installés par Composer **au build/au premier démarrage** du conteneur
(`entrypoint.sh`). Hors Docker : `composer install && php artisan key:generate &&
php artisan migrate --seed`. Le `composer.lock` est versionné.

`openspout/openspout` est aliasé (`5.16.2 as 4.33.0`) : openspout 4, exigé par
Filament 3, est visé par un avis de sécurité sans correctif. Tant que l'alias est
là, ne pas ajouter d'export XLSX Filament (il échouerait). À retirer dès que
Filament accepte openspout 5 (voir `specs/001-home-cms/research.md`, R9).
