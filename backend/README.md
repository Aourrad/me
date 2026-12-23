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

Réponses **non enveloppées** (`JsonResource::withoutWrapping()`) → JSON 1:1 avec
les interfaces `Article` / `CmsPage` du frontend.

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

```bash
export ADMIN_EMAIL=vous@votre-domaine
read -rs ADMIN_PASSWORD && export ADMIN_PASSWORD   # saisi sans écho ni historique
APP_URL=https://votre-domaine make prod-up
docker compose -f docker-compose.yml -f docker-compose.prod.yml exec api \
  php artisan migrate --seed --force
```

| Variable         | Rôle |
|------------------|------|
| `ADMIN_EMAIL`    | compte créé au seed, autorisé sur `/admin` (défaut `admin@epure.studio`) |
| `ADMIN_PASSWORD` | **obligatoire** : le seed échoue s'il est vide ou vaut `password` |
| `ADMIN_EMAILS`   | autres comptes autorisés sur `/admin`, séparés par des virgules |

Le seed ne modifie jamais un compte existant : sur une base déjà semée avec
`password`, changer ce mot de passe (ou supprimer le compte puis reseeder).
Un compte créé par `make admin` doit figurer dans `ADMIN_EMAILS`.

Tout passe par l'**edge** (:80). Points de vigilance prod :
- définir un vrai `APP_KEY` (généré au démarrage) ;
- `opcache.validate_timestamps=0` (voir `docker/php/php.ini`) ;
- placer un TLS devant l'edge (Traefik/Caddy/hébergeur).

## Notes d'installation

Ce dossier est un **squelette Laravel 12 “slim”** + le code métier. Les vendors
sont installés par Composer **au build/au premier démarrage** du conteneur
(`entrypoint.sh`). Hors Docker : `composer install && php artisan key:generate &&
php artisan migrate --seed`. Le `composer.lock` est versionné.

`openspout/openspout` est aliasé (`5.16.2 as 4.33.0`) : openspout 4, exigé par
Filament 3, est visé par un avis de sécurité sans correctif. Tant que l'alias est
là, ne pas ajouter d'export XLSX Filament (il échouerait). À retirer dès que
Filament accepte openspout 5 (voir `specs/001-home-cms/research.md`, R9).
