# Contenu de la home servi par Laravel/Filament (structure fixe)

* **Auteur :** Amirouche Ourrad
* **Statut :** Approuvé (corrections de revue appliquées le 2026-12-18)
* **Date :** 2026-12-18

--------------------------------------------------------------------------------

## Overview

La home du portfolio (Nuxt 4, rendu SSR, expérience WebGL pilotée par le scroll) a tout son
contenu écrit en dur dans `app/pages/index.vue`. Ce design fait servir ce contenu par le backend
Laravel/Filament du dépôt (`backend/`), sans changer la structure de la page.

La **structure** reste dans le code : ordre des sections, ids `hero`, `about`, `projets`,
`methode`, `ia`, `stack`, et ce qu'ils pilotent :

* `STORY` (`app/composables/storyline.ts`) associe chaque section à une forme WebGL ;
* `SHIFT` décale le canvas selon la section active ;
* `LAND` fixe le point d'arrivée du scroll quand on clique un lien du menu (atterrissage de la
  nav) ;
* `navLinks` construit le menu, et la section Stack est enveloppée dans un conteneur sticky
  avant le footer.

Le **contenu** (textes, projets, étapes de la méthode, nœuds IA, éléments de stack) vient d'une
route Laravel, sous forme d'un objet JSON indexé par id de section. Un colophon « comment ce site
est construit », placé dans le footer et hors du menu, explique cette architecture et renvoie
vers le dépôt GitHub.

Si l'API échoue, renvoie un contenu invalide ou répond en plus de 1500 ms, la page affiche le
contenu embarqué. Un libellé dans le colophon donne la source du contenu affiché.

### Lexique

* **Kicker** : petit surtitre numéroté au-dessus d'un titre de section (`§02 · PROJETS`).
* **HUD** : bandeau de la section Méthode qui affiche le nom de l'étape en cours.
* **Contenu embarqué** : copie du contenu livrée avec le front (`shared/home-content.json`).
* **Spec Kit** : outil de spécification du dépôt (`/speckit-specify`, `/speckit-plan`, …) qui
  produit la spec, le plan et les tâches à partir de ce design.

## The Problem

Le propriétaire est le seul éditeur et modifie la home quelques fois par an : un CMS ne lui fait
gagner aucun temps. Le site sert de vitrine auprès de recruteurs, et rien n'y montre
aujourd'hui la maîtrise de Laravel et Filament :

* **Le backend existe mais ne sert rien à la home.** `backend/` contient un modèle `Page`, une
  ressource Filament et une route `pages/{slug}`, mais la home ne l'appelle pas.
* **Le contrat présent dans le dépôt est obsolète et n'est pas distingué de la home.**
  `CmsBlock` (`app/composables/useCmsContent.ts`), le README, le seeder et le formulaire Filament
  décrivent une ancienne landing « ÉPURE — Studio » avec des blocs
  `hero/section/services/steps/cta`. Rien n'indique qu'ils ne servent pas la page actuelle.
* **Le formulaire Filament actuel permet de casser la page.** C'est un `Builder` qui permet de
  réordonner, dupliquer ou supprimer des blocs. Or l'ordre et les ids des sections pilotent
  l'expérience WebGL.
* **Rien n'est testé côté backend, et il n'y a pas de CI.** Un contenu invalide ne serait détecté
  par personne avant la prod.
* **Rien sur la page ne dit comment le site est construit.** Un recruteur qui ne lit pas le code
  ne voit pas le CMS, puisque la page servie par Laravel sera identique à la page en dur.

La solution : brancher la home sur Laravel pour le contenu seulement, avec un formulaire Filament
à champs fixes, un contrat testé des deux côtés, un repli sur le contenu embarqué, et un colophon
qui rend l'architecture visible.

## Goals

* **Contenu servi par le CMS.** Avec l'API disponible et un contenu valide, chaque texte de la
  colonne « Vient du CMS » du tableau de frontière vient de `GET /api/v1/home`, au premier
  rendu SSR comme en navigation côté client. Le HTML rendu côté serveur contient tous ces textes.
* **Structure intacte.** L'ordre, les ids, `STORY`, `SHIFT`, `LAND` et `navLinks` ne changent
  pas. Le test e2e `e2e/home.spec.ts` vérifie les ids et l'ordre des sections dans le DOM.
* **Édition sûre dans Filament.** Le formulaire de la home a des champs fixes par section et
  des listes bornées. Il ne permet ni de réordonner, ni d'ajouter, ni de supprimer une section.
  Il applique les mêmes règles que la garde du front, ce qu'un test vérifie.
* **Repli.** Si l'API est en erreur, renvoie un contenu invalide ou dépasse 1500 ms, la page
  affiche tout le contenu embarqué. Aucune erreur liée à l'API n'est visible du visiteur
  (raisons couvertes : `timeout`, `http`, `network`, `invalid`).
* **Source visible.** Un indicateur à trois états (`cms`, `fallback`, `static`) est présent
  dans le colophon et en `data-source`. Chaque repli produit un `console.warn` avec sa raison
  (dans les logs serveur en SSR, dans la console du navigateur en navigation client).
* **Contrat testé et indépendant de Laravel.** Une fixture JSON valide et une liste de variantes
  invalides décrivent le contrat. Vitest vérifie que la garde TS accepte l'une et rejette les
  autres. PHPUnit vérifie la même chose pour les règles Laravel, et que la route renvoie la
  fixture. Une CI GitHub Actions lance typecheck, Vitest, Playwright et les tests Laravel à chaque
  push.
* **Deux contrats séparés et documentés.** Le chemin générique `pages/{slug}` (blocs
  `hero/section/services/steps/cta`) et `useCmsContent.ts` sont conservés (décision de l'auteur,
  2026-12-18), même si rien ne les appelle aujourd'hui. Leur documentation dit qu'ils ne servent
  pas la home. La ligne `home` n'est plus visible ni modifiable depuis l'ancien formulaire Pages.
* **Constitution cohérente.** Le principe V exige aujourd'hui que tout contenu suive le contrat
  de blocs et passe par `BlockRenderer`. La constitution passe de 1.0.0 à 1.1.0 pour ajouter le
  cas des pages à structure fixe.

## Non-Goals

* **Contrôle de la structure par le CMS** (ordre, ajout ou suppression de sections). Exclu, car
  la structure pilote le WebGL.
* **BlockRenderer générique pour la home.** Inutile quand la structure est fixe. Le
  BlockRenderer des articles ne change pas.
* **Identité et SEO dans le CMS.** `app/utils/profile.ts` reste la source unique du nom, du
  rôle, des liens, du SEO et du JSON-LD.
* **Réécriture du backend en Rust.** Hors périmètre. Le contrat JSON et ses fixtures doivent
  seulement permettre qu'un autre backend les respecte plus tard.
* **Cache** côté Laravel ou Nuxt, route Nitro intermédiaire, CI contre une API réelle, OpenAPI,
  JSON Schema, champ `version`, génération de code.
* **Changements du chemin CMS des articles** (`useArticle`, `/articles/[slug]`). Le défaut de
  base publique décrit dans Risques y est suivi séparément.
* **Démo publique du back-office Filament.** La démonstration passe par le dépôt et le
  colophon.

## Open Questions

* **Bornes des nœuds IA** : la mise en page d'`AiOrchestra` dépend du nombre de nœuds. Les
  bornes proposées (3 à 6) sont à valider visuellement aux deux extrêmes pendant
  `/speckit-plan`.
* **Délai de 1500 ms** : à confirmer par une mesure de l'appel interne pendant `/speckit-plan`.

### Questions résolues

* Filament est en `^3.2` et Laravel en `^11.9` (`backend/composer.json`).
* Le backend est déployé en prod : `docker-compose.prod.yml` lance `api` et `api-nginx` derrière
  l'edge, et donne `NUXT_API_INTERNAL_BASE` au front. La base publique y vaut `""` (même
  origine), ce que traite la règle de base décrite dans Front Nuxt.
* ofetch refait par défaut un essai sur les GET : le fetch de la home passe `retry: 0`.
* `pages/{slug}`, son contrôleur, sa ressource HTTP et `useCmsContent.ts` restent en place
  (décision de l'auteur).

## Critical User Journeys (CUJs)

### CUJ 1 : un recruteur visite la home

* **Given** : le backend est en ligne, la ligne `home` contient un contenu valide.
* **When** : le recruteur ouvre la home, puis va sur un article et revient sur `/`.
* **Then** : les deux affichages montrent le contenu du CMS. Le HTML serveur contient tous les
  textes, l'expérience WebGL est inchangée, et le colophon affiche « Contenu servi par Laravel +
  Filament » avec un lien vers le dépôt GitHub.

### CUJ 2 : le propriétaire modifie un projet dans Filament

* **Given** : le propriétaire est connecté à `/admin`.
* **When** : il change la description d'un projet et enregistre.
* **Then** : le formulaire refuse une valeur hors bornes, un lien qui n'est ni `https://`, ni
  `/…`, ni `#…`, ou un `k` en double. Après enregistrement, la visite suivante de la home affiche
  le nouveau texte sans redéploiement.

### CUJ 3 : le backend est en panne ou lent

* **Given** : l'API ne répond pas, répond en erreur ou dépasse 1500 ms.
* **When** : un visiteur ouvre la home.
* **Then** : le délai ajouté par l'appel API est d'au plus 1500 ms, puis la page s'affiche avec le
  contenu embarqué, sans erreur visible. L'indicateur passe à `fallback`, un `console.warn` donne
  la raison, et `?debug` l'affiche dans le colophon.

### CUJ 4 : le développeur travaille sans backend

* **Given** : ni `NUXT_API_INTERNAL_BASE` ni `NUXT_PUBLIC_API_BASE` ne sont définies (cas de
  `npm run dev`, des tests et du job Playwright).
* **When** : il lance `npm run dev` ou les tests.
* **Then** : la page utilise le contenu embarqué sans aucun appel réseau, et l'indicateur vaut
  `static`, pas `fallback`.

### CUJ 5 : un contenu invalide est introduit

* **Given** : une modification rend la fixture, le seeder, le contenu embarqué ou les règles
  Laravel non conformes au contrat (champ manquant, quatrième étape, lien `javascript:` ou
  `//x`).
* **When** : la modification est poussée.
* **Then** : la CI échoue sur un test Vitest, PHPUnit ou d'égalité des copies JSON, avant toute
  fusion dans `main`.

## Technical Plan (Architecture)

### Vue d'ensemble du flux

```text
                Filament /admin                         CI (GitHub Actions)
        page « Contenu de la home »            typecheck · vitest · playwright · php artisan test
        (onglets fixes, Repeaters bornés,                     │
         règles HomeContentRules, normalisation)              │ lit
                     │ enregistre                              ▼
                     ▼                                 shared/home-content.json          ◄── source
   pages (ligne slug=home) ── colonne JSON `sections`  shared/home-content.invalid.json  ◄── source
                     │                                         │ (copies identiques vérifiées par test)
                     │                                         ▼
                     │                          backend/database/data/home-content*.json
                     │                                         │ (seed initial, fixtures PHPUnit)
                     ▼
     GET /api/v1/home ── HomeController (lecture directe, 404 si ligne ou `sections` absente)
                     │ JSON (contrat)
                     ▼
   Nuxt : useHomeContent() ── useAsyncData('home')   [SSR et navigation client]
        aucune base configurée ─────────────► { content: embarqué, source: 'static' }
        sinon $fetch(base résolue + '/api/v1/home', timeout 1500 ms, retry 0)
                     │
          isHomeContent(json) ?  ── oui ──► { content: json, source: 'cms' }
                     │ non / erreur / délai
                     ▼
                     { content: embarqué, source: 'fallback', reason }   + console.warn
                     │
                     ▼
   app/pages/index.vue : structure en dur, textes lus dans `content.<section>`
   SiteFooter : colophon + indicateur data-source + lien vers le dépôt
```

### Frontière code / CMS

| Section | Reste dans le code | Vient du CMS |
| --- | --- | --- |
| `hero` | kicker `§00 · PROFIL`, titre et lead (tirés de `profile`) | rien |
| `about` | id, `align`, kicker `§01` | `title`, `lead` |
| `projets` | id, `align`, kicker `§02` | `title`, `lead`, `items[]` : `k`, `h`, `p`, `href`, `img?` |
| `methode` | id, kicker `§03`, numéros `01-03` | `title`, `steps` (exactement 3) : `b`, `p` ; les noms du HUD sont `steps[i].b` en majuscules |
| `ia` | id, kicker `§04` | `title`, `lead`, `hub` et `nodes[]` : `k`, `h`, `p`, `tags[]` |
| `stack` | id, `align`, `invert`, couleur du curseur, kicker `§05`, sticky | `title`, `items[]` : `k`, `d` |
| `colophon` | emplacement (footer), lien vers le dépôt (`profile.repo`), libellé de source | `title`, `body` |
| global | ordre, ids, `navLinks`, `STORY`, `SHIFT`, `LAND`, `profile`, SEO, JSON-LD | rien |

Le colophon est placé dans `SiteFooter`, hors de `navLinks`. On ne touche ni au sticky de Stack
ni à la storyline.

### Contrat `GET /api/v1/home`

Réponse 200, `Content-Type: application/json`.

```text
HomeContent {
  about:    { title: str(1..120), lead: str(1..400) }
  projets:  { title: str(1..120), lead: str(1..400),
              items: [ { k: str(1..40), h: str(1..80), p: str(1..300),
                         href: lien, img?: chemin } ] (1..6) }
  methode:  { title: str(1..120),
              steps: [ { b: str(1..40), p: str(1..300) } ] (exactement 3) }
  ia:       { title: str(1..120), lead: str(1..400),
              hub:   { k: str(1..40), h: str(1..80), p: str(1..300), tags: [str(1..30)] (0..4) },
              nodes: [ { k: str(1..40), h: str(1..80), p: str(1..300),
                         tags: [str(1..30)] (0..4) } ] (3..6) }
  stack:    { title: str(1..120), items: [ { k: str(1..24), d: str(1..160) } ] (3..8) }
  colophon: { title: str(1..120), body: str(1..600) }
}
lien   = "https://…", ou "/" non suivi d'un second "/", ou "#…"
         (refusés : "javascript:", "http:", "//…")
chemin = "/" non suivi d'un second "/" (aucune image tierce)
```

Sens des champs : `title` titre de section, `lead` texte d'introduction, `k` étiquette courte
(surtitre en police mono), `h` titre de carte, `p` paragraphe, `b` nom de l'étape, `d`
description affichée au survol, `hub` carte centrale de l'orchestrateur, `tags` mots-clés.

* `k` est unique dans chaque liste (`projets.items`, `ia.nodes`, `stack.items`). Il sert de clé
  de rendu Vue.
* Les clés inconnues sont ignorées. Une clé requise manquante, une valeur `null`, un type faux,
  une longueur ou un nombre d'éléments hors bornes rendent tout le contenu invalide.
* Les textes sont rendus par interpolation Vue, jamais via `v-html`. Un HTML éventuel s'affiche
  tel quel, sans être interprété.
* Réponse 404 si la ligne `home` ou sa colonne `sections` n'existe pas. Le front la traite comme
  une erreur, donc il bascule en repli.
* `shared/home-content.json` (valide) et `shared/home-content.invalid.json` (liste de variantes
  invalides) sont la définition de référence. Tout backend (Laravel aujourd'hui, autre plus
  tard) doit renvoyer une réponse que la garde accepte.

### Backend Laravel

* **Stockage.** Une migration ajoute une colonne JSON nullable `sections` à la table `pages`. Le
  modèle `Page` la caste en `array`. La ligne `slug = home` porte le contenu. `blocks` et `seo`
  ne sont pas utilisés pour la home.
* **Route.** `GET /api/v1/home` est servie par un `HomeController` (méthode `show`). Le
  contrôleur lit `sections` de la ligne `home` (une requête SQL sur un slug unique) et la renvoie,
  ou répond 404. Aucun cache : avec `CACHE_STORE=database`, un cache lirait lui aussi une ligne
  en base.
* **Règles.** Une classe `HomeContentRules` contient l'unique jeu de règles Laravel du contrat
  (longueurs, nombres d'éléments, `distinct` sur `k`, format de `lien` et de `chemin`). La page
  Filament et les tests l'utilisent.
* **Formulaire Filament.** Une page Filament dédiée, « Contenu de la home », édite la ligne
  `home` :
  * un onglet par section, aucun ajout ni suppression de section ;
  * des listes bornées selon le contrat, réordonnables seulement pour les projets, les nœuds et
    la stack, et exactement 3 étapes pour la méthode ;
  * les règles de `HomeContentRules` ;
  * à l'enregistrement, une normalisation : listes réindexées en tableaux, champs optionnels
    vides retirés (jamais de `null`). La garde du front reste l'autorité finale.
* **Ancien chemin.** `pages/{slug}`, `PageController`, `PageResource` (HTTP), `TransformsBlocks`
  et, côté front, `useCmsContent.ts` restent inchangés, avec une documentation (docblocks,
  `routes/api.php`, README) qui précise qu'ils ne servent pas la home. Deux changements
  seulement :
  * `PageResource` (Filament) exclut la ligne `slug = home` de sa liste, ce qui supprime le
    double éditeur et empêche de renommer ou supprimer cette ligne depuis Pages ;
  * `PageSeeder` sème un slug d'exemple (`exemple`) au lieu de `home`.
* **Seed.** Un `HomeContentSeeder` lit `backend/database/data/home-content.json` et remplit
  `sections` uniquement si la colonne est vide. Il n'écrase jamais une modification faite dans
  Filament.
* **Tests (création de `backend/tests/`).**
  * Feature : après seed, `GET /api/v1/home` répond 200 et renvoie exactement la fixture ; sans
    ligne, 404.
  * Règles : `HomeContentRules` accepte la fixture et rejette chaque variante de
    `home-content.invalid.json`. PHPUnit ne réécrit pas les bornes.
  * Livewire : un enregistrement via la page Filament produit une réponse
    `GET /api/v1/home` acceptée par `HomeContentRules`, avec des listes en tableaux et sans
    `null`.

### Front Nuxt

* **`shared/homeContent.ts`** : le type `HomeContent` et une fonction pure
  `isHomeContent(x: unknown): x is HomeContent`, qui applique toutes les règles du contrat, sans
  dépendance. Elle est importable côté app, côté serveur et dans Vitest.
* **`shared/home-content.json`** : le contenu actuel d'`index.vue`, sorti tel quel au format du
  contrat. Il sert de contenu embarqué et de fixture.
* **Deux copies des fichiers JSON.** Le build du front a pour contexte la racine, mais
  `.dockerignore` exclut `backend/`. Le build de l'API a pour contexte `./backend` et ne voit pas
  `shared/`. Chaque JSON de `shared/` est donc copié dans `backend/database/data/`, et un test
  Vitest vérifie que les copies sont identiques.
* **`app/composables/useHomeContent.ts`** : un appel `useAsyncData('home', fetchHome)`, exécuté
  au rendu SSR comme en navigation côté client.
  * **Règle de base.** `static` est choisi seulement quand aucune base n'est configurée : ni
    base interne (`apiInternalBase`), ni base publique (`public.apiBase`) au sens de
    `runtimeConfig`. Sinon, en SSR, l'appel utilise la base résolue par `resolveApiBase`, déjà
    exportée par `useArticle.ts`. Côté client, une base publique vide signifie « même origine » :
    l'appel se fait sur le chemin relatif `/api/v1/home`.
  * Appel : `$fetch(url, { timeout: 1500, retry: 0 })`, puis `isHomeContent`. Si la garde
    accepte : `source: 'cms'`. En cas d'erreur, de délai dépassé ou de rejet : contenu embarqué,
    `source: 'fallback'`, `reason` parmi `timeout | http | network | invalid`, et un
    `console.warn` avec la raison et la durée.
  * Le résultat passe dans le payload : l'hydratation reprend la même source, sans second appel.
  * Délai : l'appel SSR passe par le réseau interne Docker et lit une ligne SQL, soit quelques
    dizaines de millisecondes attendues. Les 1500 ms ne servent qu'en cas de panne. La valeur
    sera revue après mesure pendant `/speckit-plan`.
* **`app/pages/index.vue`** : les tableaux en dur disparaissent. Les props des sections lisent
  `content.<section>`. Kickers, ids, `align` et `navLinks` restent en dur.
* **`MethodSection.vue`** : les noms du HUD sont dérivés de `steps[i].b` en majuscules au lieu de
  la liste en dur.
* **`app/components/experience/SiteFooter.vue`** : reçoit `colophon` et `source`. Il affiche le
  titre et le texte du colophon, le lien vers le dépôt (nouvelle constante `profile.repo`), et un
  libellé selon la source : `cms` donne « Contenu servi par Laravel + Filament », `fallback` et
  `static` donnent « Contenu embarqué ». Le texte du colophon décrit l'architecture sans affirmer
  la source du contenu affiché. L'attribut `data-source` porte la valeur exacte. Avec `?debug`
  (flag existant `useDebugFlag`), `reason` est affichée.
* **Aucun cache Nuxt.** La route `/` reste en `prerender: false`. Un repli n'est donc jamais mis
  en cache.

### Tests et CI

| Niveau | Test | Échoue si |
| --- | --- | --- |
| Vitest | `isHomeContent` accepte `shared/home-content.json` | le contenu embarqué ne respecte plus le contrat |
| Vitest | `isHomeContent` rejette chaque variante de `shared/home-content.invalid.json` (clé manquante, `null`, 4e étape, 7 nœuds, `k` en double, `javascript:`, `//x`, texte trop long) | la garde laisse passer un contenu invalide |
| Vitest | `fetchHome` : `static`, `cms` en SSR, `cms` côté client avec base publique vide (appel relatif), `fallback` (timeout, 500, réponse invalide), avec `$fetch` simulé | la règle de base, le repli ou l'indicateur est faux |
| Vitest | les copies JSON de `shared/` et de `backend/database/data/` sont identiques | les copies divergent |
| PHPUnit | route : 200 et égalité avec la fixture après seed ; 404 sans ligne | l'API ne respecte plus le contrat |
| PHPUnit | `HomeContentRules` accepte la fixture et rejette chaque variante invalide | Filament et la garde n'appliquent plus les mêmes règles |
| PHPUnit (Livewire) | enregistrement via la page Filament, puis réponse acceptée par les règles | Filament enregistre une forme que le front rejette |
| Playwright | `e2e/home.spec.ts` étendu : texte présent dans le HTML, `data-source="static"`, ids et ordre des sections | le chemin sans backend ou la structure a changé |

Un workflow `.github/workflows/ci.yml` lance à chaque push et pull request :

* `npm ci`, `npm run typecheck`, `npm test` ;
* `npx playwright install chromium`, puis `npm run test:e2e` (le serveur de dev démarre sans
  backend, donc en `static`) ;
* dans `backend/` : `composer install`, puis `php artisan test` (SQLite en mémoire).

La CI n'appelle jamais une API réelle.

### Constitution et documentation

* La constitution passe de 1.0.0 à 1.1.0 (MINOR : portée étendue, la règle des pages à blocs
  reste inchangée), avec un Sync Impact Report. Le principe V distingue les pages à blocs libres,
  rendues par `BlockRenderer` (articles, chemin générique `pages/{slug}`), des pages à structure
  fixe (la home), qui suivent un contrat par section validé par une garde partagée dans
  `shared/`. Le même amendement retire EGM du « Flux de développement ».
* Le README remplace la description du contrat de la home par un renvoi vers
  `shared/homeContent.ts` et les fixtures. Le contrat `pages/{slug}` y reste documenté, avec la
  mention qu'il ne sert pas la home.

### Ordre de déploiement et retour arrière

1. Backend d'abord : migration, seed, route, formulaire. Aucun impact visible : le front actuel
   n'appelle pas la route.
2. Front ensuite. Si la route manque (404) ou si le backend est en panne, le front bascule en
   repli. L'ordre n'est donc pas bloquant.
3. Retour arrière : revenir au commit front précédent (contenu en dur). Le `down()` de la
   migration supprime la colonne `sections` et les éditions Filament : exporter `sections`
   avant un rollback de migration.

## Risques et parades

| Risque | Impact | Parade | Risque résiduel |
| --- | --- | --- | --- |
| Les règles Filament et la garde TS divergent | Filament enregistre sans erreur, puis la page reste en repli | Un seul jeu de règles Laravel et des variantes invalides partagées, testées des deux côtés | Une règle ajoutée d'un seul côté sans variante de test |
| Filament enregistre une forme différente du contrat (`null`, listes indexées) | Repli permanent après un enregistrement | Normalisation à l'enregistrement, test Livewire | Comportement de Filament 3.2 à confirmer pendant le plan |
| Base publique vide en prod lue comme « pas de backend » | Contenu embarqué et indicateur faux en navigation client | Règle de base : `static` seulement sans aucune base ; base vide côté client = chemin relatif | `useArticle` a le même défaut, hors périmètre, à suivre séparément |
| Backend en panne ou lent | Chaque visite attend jusqu'à 1500 ms, puis affiche le contenu embarqué | Délai court, `retry: 0`, repli global, `console.warn` | Pas de disjoncteur : le délai est payé à chaque visite pendant la panne (accepté pour le trafic d'un portfolio) |
| Contenu embarqué en retard sur Filament | Pendant une panne, les visiteurs voient le contenu du dernier build | Le libellé « Contenu embarqué » le signale | Accepté : la mise à jour du JSON embarqué reste manuelle |
| Lien externe déguisé (`//…`, `javascript:`) | Redirection vers un site tiers depuis le portfolio | Format `lien` et `chemin` dans la garde et dans `HomeContentRules`, variantes de test | Aucun connu |
| Accès à `/admin` | Modification du contenu public par un tiers | Compte unique avec mot de passe fort, limite de tentatives, aucun secret dans le dépôt public | Dépend de la configuration de prod |
| Rollback de la migration | Perte des éditions faites dans Filament | Exporter `sections` avant le rollback | Opération manuelle |

## Alternatives Considered

Les rejets marqués « Rejeté par l'auteur » ont été décidés pendant le brainstorm et la revue du
design (`specs/001-home-cms/reviews/2026-12-17-goldfish-brainstorm.md`).

### Alternative A : pas de CMS, contenu sorti dans un fichier typé du front

* **Pros** : aucune API, aucun repli, aucun contrat à synchroniser. Pour un seul éditeur qui
  modifie quelques fois par an, le coût d'édition est le même (modifier un fichier, redéployer).
* **Cons** : ne montre rien de Laravel ni de Filament.
* **Raison du rejet** : Rejeté par l'auteur. Le besoin est la démonstration de Laravel et
  Filament auprès de recruteurs, que cette option ne fournit pas.

### Alternative B : `BlockRenderer` générique et structure pilotée par le CMS

* **Pros** : le CMS peut ajouter, supprimer ou réordonner des sections, et le modèle reste
  identique à celui des articles.
* **Cons** : les ids et l'ordre des sections pilotent `STORY`, `SHIFT`, `LAND`, `navLinks` et le
  sticky de Stack. Une modification dans Filament pourrait casser l'expérience 3D sans erreur
  visible.
* **Raison du rejet** : Rejeté par l'auteur. Rendre la structure modifiable exigerait de faire
  passer tous les réglages WebGL dans les données et de les valider, pour une flexibilité dont
  un seul éditeur n'a pas besoin.

### Alternative C : page d'erreur visible si l'API échoue

* **Pros** : une panne du backend se voit tout de suite.
* **Cons** : un recruteur verrait une erreur à chaque panne ou redémarrage du backend. La home,
  qui ne dépend de rien aujourd'hui, deviendrait aussi fragile que Laravel. Contredit le principe
  V (le repli doit permettre de développer le front sans backend).
* **Raison du rejet** : Rejeté par l'auteur. Exposer chaque panne aux visiteurs coûte plus cher
  que l'information qu'elle donne. L'indicateur de source, le `console.warn` et la CI la donnent
  sans gêner le visiteur.

### Alternative D : réutiliser le formulaire Filament à `Builder` et la colonne `blocks`

* **Pros** : aucun nouveau formulaire.
* **Cons** : le `Builder` permet de réordonner, dupliquer ou supprimer des blocs, et son format
  (`[{type, data}]`) ne correspond pas au contrat par section.
* **Raison du rejet** : Rejeté par l'auteur. Un contenu enregistré pourrait être rejeté par le
  front sans que personne le voie, et la structure deviendrait modifiable.

### Alternative E : servir la home via `GET /api/v1/pages/home` avec un champ `sections`

* **Pros** : pas de nouvelle route.
* **Cons** : la même route renverrait deux formes selon le slug.
* **Raison du rejet** : Rejeté par l'auteur. Une route qui renvoie deux formes rend le contrat
  ambigu pour le front, les tests et un futur backend.

### Alternative F : modèle singleton `HomeContent` dans une table dédiée

* **Pros** : un nom explicite, sans colonnes inutilisées (`blocks`, `seo`) pour la home.
* **Cons** : une table et un modèle de plus pour une seule ligne.
* **Raison du rejet** : Rejeté par l'auteur. Une colonne de plus sur `Page` coûte moins qu'une
  table, et l'exclusion de la ligne `home` du formulaire Pages supprime la confusion entre les
  deux rôles.

### Alternative G : repli section par section

* **Pros** : une seule section invalide ne fait pas perdre le contenu CMS des autres.
* **Cons** : demande un état « mixte » pour l'indicateur et plus de cas de test.
* **Raison du rejet** : Rejeté par l'auteur. Une page qui mélange contenu CMS et contenu
  embarqué est difficile à diagnostiquer, pour un gain faible avec un seul éditeur.

### Alternative H : cache côté Nuxt (`routeRules` `swr` ou fonction en cache Nitro)

* **Pros** : moins d'appels à Laravel.
* **Cons** : risque de mettre en cache un rendu de repli. Une modification dans Filament
  n'apparaît qu'après expiration.
* **Raison du rejet** : Rejeté par l'auteur. Le trafic d'un portfolio ne justifie pas un contenu
  potentiellement périmé.

### Alternative I : cache Laravel invalidé à l'enregistrement

* **Pros** : une seule lecture de base par modification.
* **Cons** : avec `CACHE_STORE=database`, le cache lit lui aussi une ligne en base. Il faut un
  écouteur et un test, et une suppression, un renommage ou une écriture hors Eloquent laissent un
  contenu périmé.
* **Raison du rejet** : Rejeté par l'auteur après la revue. Aucun gain mesurable, et un risque de
  contenu périmé.

### Alternative J : route Nitro avec dernier contenu valide et disjoncteur

* **Pros** : pendant une panne, les visiteurs voient le dernier contenu valide sans attendre
  1500 ms à chaque visite. Les logs restent côté serveur.
* **Cons** : un fichier, un état en mémoire perdu au redémarrage, et un saut réseau de plus.
* **Raison du rejet** : Rejeté par l'auteur. La complexité ajoutée dépasse le gain pour le
  trafic d'un portfolio. Le compromis est consigné dans Risques et parades.

### Alternative K : JSON Schema et champ `version` dans le contrat

* **Pros** : un format standard, lisible par d'autres outils et d'autres langages.
* **Cons** : un fichier de plus à garder aligné. Un champ `version` vérifié nulle part ne protège
  rien.
* **Raison du rejet** : Rejeté par l'auteur. Les fixtures valide et invalides, testées par Vitest
  et PHPUnit, fixent le contrat sans fichier supplémentaire.

### Alternative L : supprimer l'ancien chemin `pages/{slug}` et `useCmsContent.ts`

* **Pros** : dépôt sans code inutilisé.
* **Cons** : retire une route générique documentée et testable, qui montre aussi le modèle à
  blocs de Filament à un lecteur du dépôt.
* **Raison du rejet** : Rejeté par l'auteur. L'auteur préfère garder les deux modèles,
  documentés et séparés.

--------------------------------------------------------------------------------

## Additional Resources

* [Brief](../../specs/001-home-cms/reviews/goldfish-raw/concepts_brief.md)
* [Revue du brainstorm](../../specs/001-home-cms/reviews/2026-12-17-goldfish-brainstorm.md)
* [Rapport de résolution de la revue du design](../../specs/001-home-cms/reviews/goldfish-raw/goldfish_review_report.md)
* [Constitution](../../.specify/memory/constitution.md) (principes I, V, VI)
