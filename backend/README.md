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

Les conversions tournent en **sync** (`QUEUE_CONNECTION=sync`), donc pas de worker
requis. Nécessite l'extension **GD** (présente dans l'image PHP).

Types de blocs d'article (miroir du `BlockRenderer` Nuxt) :
`heading` · `paragraph` · `quote` · `list` · `image` · `gallery` · `schema` · `prototype`.

## Contrat d'API (lecture seule, public)

| Méthode | Route                         | Réponse |
|---------|-------------------------------|---------|
| GET     | `/api/v1/articles`            | Liste (cartes, sans blocs) |
| GET     | `/api/v1/articles/{slug}`     | Article complet (blocs) — 404 si absent/non publié |
| GET     | `/api/v1/pages/{slug}`        | Page (seo + blocs) |
| GET     | `/api/v1/home`                | Contenu de la home (structure fixe, `shared/homeContent.ts`) |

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
- Adminer    : http://localhost:8080  (serveur `db`, user/pass `epure`/`secret`)

Le frontend n'utilise l'API que si `NUXT_PUBLIC_API_BASE` est défini (c'est le cas
dans `docker-compose.yml`). En dehors de Docker, `npm run dev` garde le contenu mock.

## Commandes utiles (`make help`)

```
make up | down | logs | setup
make migrate | seed | fresh | key | admin | shell | psql
make prod-up | prod-down | prod-migrate | prod-seed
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
  le port de l'edge à côté du terminateur. L'IP d'origine n'est pas encore
  suivie : à régler dans `docker/edge/` (`real_ip`) au choix de l'hébergement,
  sinon la limitation de connexion redevient commune à tous les visiteurs.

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
