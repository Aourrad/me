# Contenu de la home servi par Laravel/Filament (structure fixe)

*   **Author:** Amirouche Ourrad
*   **Status:** Proposed
*   **Date:** 2026-12-18

--------------------------------------------------------------------------------

## Overview

La home du portfolio (Nuxt 4, rendu SSR, expérience WebGL pilotée par le scroll) a tout son
contenu écrit en dur dans `app/pages/index.vue`. Ce design fait servir ce contenu par le backend
Laravel/Filament du dépôt (`backend/`), sans rien changer à la structure de la page.

La **structure** reste dans le code : ordre des sections, ids `hero`, `about`, `projets`,
`methode`, `ia`, `stack`, et tout ce qu'ils pilotent (formes WebGL dans `storyline.ts`, décalage
du canvas, atterrissage de la nav, menu, sticky de Stack). Le **contenu** (textes, projets,
étapes de la méthode, nœuds IA, éléments de stack) vient d'une route Laravel, sous forme d'un objet
JSON indexé par id de section. Un colophon « comment ce site est construit », placé hors du menu,
explique cette architecture et renvoie vers le dépôt GitHub.

Si l'API échoue, renvoie un contenu invalide ou répond trop lentement, la page affiche le contenu
embarqué. Un indicateur discret donne la source du contenu affiché.

## The Problem

Le propriétaire est le seul éditeur et modifie la home quelques fois par an : un CMS ne lui fait
gagner aucun temps. Le vrai besoin est ailleurs. Le site sert de vitrine auprès de recruteurs,
et rien n'y prouve aujourd'hui la maîtrise de Laravel et Filament :

- **Le backend existe mais ne sert rien à la home.** `backend/` contient un modèle `Page`, une
  ressource Filament et une route `pages/{slug}`, mais la home ne l'appelle pas.
  `useCmsPage` (`app/composables/useCmsContent.ts`) n'est appelé nulle part.
- **Le contrat présent dans le dépôt est périmé et trompeur.** `CmsBlock`, le README, le seeder
  et le formulaire Filament décrivent une ancienne landing « ÉPURE — Studio » avec des blocs
  `hero/section/services/steps/cta`. Un recruteur qui lit le dépôt y voit deux modèles
  incompatibles et du code mort.
- **Le formulaire Filament actuel permet de casser la page.** C'est un `Builder` qui laisse
  réordonner, dupliquer ou supprimer des blocs. Or l'ordre et les ids des sections pilotent
  l'expérience WebGL.
- **Rien n'est testé côté backend, et il n'y a pas de CI.** Un contenu invalide ne serait détecté
  par personne avant la prod.
- **Rien sur la page ne dit comment le site est construit.** Un recruteur qui ne lit pas le code
  ne voit pas le CMS, puisque la page servie par Laravel est identique à la page en dur.

La solution : brancher la home sur Laravel pour le contenu seulement, avec un formulaire Filament
à champs fixes, un contrat testé des deux côtés, un repli sûr, et un colophon qui rend
l'architecture visible.

## Goals

*   **Contenu servi par le CMS.** Avec l'API disponible et un contenu valide, chaque texte et
    chaque liste de la home (sauf l'identité `profile` et le SEO) vient de `GET /api/v1/home`.
    Le HTML rendu côté serveur contient tous ces textes.
*   **Structure intacte.** L'ordre, les ids, `STORY`, `SHIFT`, `LAND` et `navLinks` ne changent
    pas. Les tests `storyline` et `scrollScenes` passent sans modification.
*   **Édition sûre dans Filament.** Le formulaire de la home a des champs fixes par section et
    des listes bornées. Il ne permet ni de réordonner, ni d'ajouter, ni de supprimer une section,
    et refuse un contenu que le front rejetterait (longueurs, nombre d'éléments, liens).
*   **Repli sûr.** Si l'API est en erreur, renvoie un contenu invalide ou dépasse 1500 ms, la
    page affiche tout le contenu embarqué. Aucun visiteur ne voit d'erreur.
*   **Source visible.** Un indicateur à trois états (`cms`, `fallback`, `static`) est présent
    dans le colophon et en `data-source`. Chaque repli produit un log serveur avec sa raison.
*   **Contrat testé et indépendant de Laravel.** Une fixture JSON unique décrit le contrat. Un
    test Laravel vérifie que la route la respecte, un test Vitest vérifie que la garde TS
    l'accepte et rejette les variantes invalides. Une CI GitHub Actions lance typecheck, Vitest
    et les tests Laravel à chaque push.
*   **Deux contrats clairement séparés.** Le chemin générique `pages/{slug}` (blocs
    `hero/section/services/steps/cta`) est conservé tel quel (décision de l'auteur, 2026-12-18).
    Sa documentation (README, docblocks, `routes/api.php`) dit explicitement qu'il ne sert pas la
    home, et que la home a son propre contrat `GET /api/v1/home`.
*   **Constitution cohérente.** Le principe V est amendé (1.0.0 → 1.1.0) pour distinguer les
    pages à blocs (articles) des pages à structure fixe (home).

## Non-Goals

*   **Contrôle de la structure par le CMS** (ordre, ajout ou suppression de sections). Exclu, car
    la structure pilote le WebGL.
*   **BlockRenderer générique pour la home.** Inutile quand la structure est fixe. Le
    BlockRenderer des articles ne change pas.
*   **Identité et SEO dans le CMS.** `app/utils/profile.ts` reste la source unique du nom, du
    rôle, des liens, du SEO et du JSON-LD.
*   **Réécriture du backend en Rust.** Hors périmètre. Le contrat JSON et sa fixture doivent
    seulement permettre qu'un autre backend les respecte plus tard.
*   **CI contre une API réelle**, OpenAPI, JSON Schema, champ `version`, génération de code.
*   **Changements du chemin CMS des articles** (`useArticle`, `/articles/[slug]`).
*   **Démo publique du back-office Filament.** La démonstration passe par le dépôt et le
    colophon.

## Open Questions

*   **Backend en production** : est-il réellement déployé et joignable par le front en prod
    (`docker-compose.prod.yml`) ? Sinon, la page restera toujours en repli et le colophon devra
    le dire.
*   **Bornes des nœuds IA** : la mise en page d'`AiOrchestra` dépend du nombre de nœuds. Les
    bornes proposées (3 à 6) sont à valider visuellement aux deux extrêmes pendant
    `/speckit-plan`.

Résolu pendant la rédaction :

*   Filament est en `^3.2` et Laravel en `^11.9` (`backend/composer.json`).
*   ofetch refait par défaut un essai sur les GET, y compris après un délai dépassé. Le fetch de
    la home passe donc `retry: 0` explicitement (à confirmer dans la doc pendant le plan, sans
    effet sur le design).
*   `pages/{slug}` et son formulaire à Builder restent en place (décision de l'auteur).

## Critical User Journeys (CUJs)

### CUJ 1 : un recruteur visite la home

*   **Given** : le backend est en ligne, la ligne `home` contient un contenu valide en cache.
*   **When** : le recruteur ouvre la home.
*   **Then** : la page s'affiche avec le contenu du CMS, le HTML serveur contient tous les textes,
    l'expérience WebGL est inchangée, et le colophon affiche « Contenu servi par Laravel +
    Filament » avec un lien vers le dépôt GitHub.

### CUJ 2 : le propriétaire modifie un projet dans Filament

*   **Given** : le propriétaire est connecté à `/admin`.
*   **When** : il change la description d'un projet et enregistre.
*   **Then** : le formulaire refuse une valeur hors bornes ou un lien non `https:`. Après
    enregistrement, le cache Laravel est invalidé, et la visite suivante de la home affiche le
    nouveau texte sans redéploiement.

### CUJ 3 : le backend est en panne ou lent

*   **Given** : l'API ne répond pas, répond en erreur ou dépasse 1500 ms.
*   **When** : un visiteur ouvre la home.
*   **Then** : la page s'affiche en au plus 1500 ms de plus avec le contenu embarqué, sans erreur
    visible. L'indicateur passe à `fallback`, un log serveur donne la raison, et `?debug` affiche
    le détail.

### CUJ 4 : le développeur travaille sans backend

*   **Given** : `NUXT_PUBLIC_API_BASE` est vide.
*   **When** : il lance `npm run dev` ou les tests.
*   **Then** : la page utilise le contenu embarqué sans aucun appel réseau, et l'indicateur vaut
    `static`, pas `fallback`.

### CUJ 5 : un contenu invalide est introduit

*   **Given** : une modification rend la fixture, le seeder ou le contenu embarqué non conforme au
    contrat (champ manquant, quatrième étape, lien `javascript:`).
*   **When** : la modification est poussée.
*   **Then** : la CI échoue sur le test Laravel, le test Vitest ou le test d'égalité des copies
    JSON, avant toute fusion dans `main`.

## Technical Plan (Architecture)

### Vue d'ensemble du flux

```text
                Filament /admin                         CI (GitHub Actions)
        page « Contenu de la home »                typecheck · vitest · php artisan test
        (onglets fixes, Repeaters bornés)                     │
                     │ enregistre                              │ lit
                     ▼                                         ▼
   pages (ligne slug=home) ── colonne JSON `sections`    shared/home-content.json  ◄── source
                     │                                         │  (copie identique vérifiée par test)
     Page::saved ──► Cache::forget('home-content')             ▼
                     │                               backend/database/data/home-content.json
                     ▼                                         │ (seed initial, fixture PHPUnit)
     GET /api/v1/home ── HomeController ── Cache::rememberForever
                     │   (404 si aucune ligne ou `sections` vide)
                     │ JSON (contrat)
                     ▼
   Nuxt SSR : useHomeContent() ── useAsyncData('home')
        $fetch(base interne, timeout 1500 ms, retry 0)
                     │
          isHomeContent(json) ?  ── oui ──► { content: json,     source: 'cms' }
                     │ non / erreur / délai
                     ▼
                     { content: embarqué, source: 'fallback', reason }   + console.warn
        (apiBase vide → { content: embarqué, source: 'static' }, aucun appel)
                     │
                     ▼
   app/pages/index.vue : structure en dur, textes lus dans `content.<section>`
   SiteFooter : colophon + indicateur data-source + lien GitHub
```

### Frontière code / CMS

| Section | Reste dans le code | Vient du CMS |
| --- | --- | --- |
| `hero` | kicker `§00 · PROFIL`, titre et lead (tirés de `profile`) | rien |
| `about` | id, `align`, kicker `§01` | `title`, `lead` |
| `projets` | id, `align`, kicker `§02` | `title`, `lead`, `items[]` : `k`, `h`, `p`, `href`, `img?` |
| `methode` | id, kicker `§03`, numéros `01-03`, noms d'étapes du HUD | `title`, `steps` (exactement 3) : `b`, `p` |
| `ia` | id, kicker `§04` | `title`, `lead`, `hub` et `nodes[]` : `k`, `h`, `p`, `tags[]` |
| `stack` | id, `align`, `invert`, couleur du curseur, kicker `§05`, sticky | `title`, `items[]` : `k`, `d` |
| `colophon` | emplacement (footer), lien GitHub, indicateur de source | `title`, `body` |
| global | ordre, ids, `navLinks`, `STORY`, `SHIFT`, `LAND`, `profile`, SEO, JSON-LD | rien |

Le colophon est placé dans `SiteFooter`, hors de `navLinks`. On ne touche ni au sticky de Stack
ni à la storyline.

### Contrat `GET /api/v1/home`

Réponse 200, `Content-Type: application/json`. Texte brut uniquement, aucun HTML.

```text
HomeContent {
  about:    { title: str(1..120), lead: str(1..400) }
  projets:  { title: str(1..120), lead: str(1..400),
              items: [ { k: str(1..40), h: str(1..80), p: str(1..300),
                         href: lien, img?: lien } ] (1..6) }
  methode:  { title: str(1..120),
              steps: [ { b: str(1..40), p: str(1..300) } ] (exactement 3) }
  ia:       { title: str(1..120), lead: str(1..400),
              hub:   { k, h, p, tags: [str(1..30)] (0..4) },
              nodes: [ { k, h, p, tags } ] (3..6) }
  stack:    { title: str(1..120), items: [ { k: str(1..24), d: str(1..160) } ] (3..8) }
  colophon: { title: str(1..120), body: str(1..600) }
}
lien = chaîne commençant par "https://", "/" ou "#" (jamais "javascript:" ni "http:")
```

- Les clés inconnues sont ignorées. Une clé requise manquante, un type faux, une longueur ou un
  nombre d'éléments hors bornes rendent tout le contenu invalide.
- Réponse 404 si la ligne `home` ou sa colonne `sections` n'existe pas. Le front la traite comme
  une erreur, donc il bascule en repli.
- La fixture `shared/home-content.json` est la définition de référence : elle respecte ces
  bornes, et tout backend (Laravel aujourd'hui, autre plus tard) doit renvoyer une réponse que la
  garde accepte.

### Backend Laravel

- **Stockage.** Une migration ajoute une colonne JSON nullable `sections` à la table `pages`. Le
  modèle `Page` la caste en `array`. La ligne `slug = home` porte le contenu. `blocks` et `seo`
  ne sont pas utilisés pour la home.
- **Route.** `GET /api/v1/home` est servie par un `HomeController` (méthode `show`). Le
  contrôleur lit `Cache::rememberForever('home-content', …)` et renvoie `sections` tel quel, ou un
  404. Il n'y a pas de transformation : le formulaire garantit déjà la forme.
- **Invalidation.** Un écouteur `saved` sur `Page`, limité à `slug = home`, appelle
  `Cache::forget('home-content')`.
- **Formulaire Filament.** Une page Filament dédiée, « Contenu de la home », édite la ligne
  `home` :
  - un onglet par section (`Tabs`), aucun ajout ni suppression de section ;
  - des `Repeater` avec `minItems` et `maxItems` égaux aux bornes du contrat, `reorderable`
    seulement pour les listes où l'ordre est du contenu (projets, nœuds, stack), et un nombre fixe
    de 3 éléments pour les étapes ;
  - des règles `maxLength` et `required` alignées sur le contrat ;
  - une règle de format sur `href` et `img` (`https://`, `/` ou `#`).
- **Ancien chemin.** `pages/{slug}`, `PageController`, `PageResource` (HTTP et Filament),
  `TransformsBlocks`, `PageSeeder` et, côté front, `app/composables/useCmsContent.ts` restent
  inchangés. Seule leur documentation (docblocks, `routes/api.php`, README) précise qu'ils ne
  servent pas la home. `PageSeeder` (`updateOrCreate` sur `title`, `seo`, `blocks`) ne touche pas
  la colonne `sections`.
- **Seed.** Un `HomeContentSeeder` lit `backend/database/data/home-content.json` et remplit
  `sections` uniquement si la colonne est vide. Il n'écrase jamais une modification faite dans
  Filament.
- **Tests (création de `backend/tests/`).** Un test Feature seed la base de test, appelle
  `GET /api/v1/home`, vérifie un 200, la structure et les bornes, et l'égalité avec la fixture. Un
  second test vérifie le 404 sans ligne, puis l'invalidation du cache après une modification.

### Front Nuxt

- **`shared/homeContent.ts`** : le type `HomeContent` et une fonction pure
  `isHomeContent(x: unknown): x is HomeContent`, qui applique toutes les bornes du contrat, sans
  dépendance. Elle est importable côté app, côté serveur et dans Vitest.
- **`shared/home-content.json`** : le contenu actuel d'`index.vue`, sorti tel quel au format du
  contrat. Il sert de contenu embarqué et de fixture.
- **`app/composables/useHomeContent.ts`** : un appel
  `useAsyncData('home', fetchHome)`.
  - `fetchHome` résout la base comme `useArticle` (base interne en SSR, base publique côté
    client), via une fonction `resolveApiBase` exportée et partagée au lieu d'être dupliquée.
  - Base vide : `{ content: embarqué, source: 'static' }`, sans appel réseau.
  - Sinon : `$fetch(base + '/api/v1/home', { timeout: 1500, retry: 0 })`, puis
    `isHomeContent`. Si la garde accepte : `source: 'cms'`. En cas d'erreur, de délai dépassé ou
    de rejet par la garde : contenu embarqué, `source: 'fallback'`, `reason` parmi
    `timeout | http | network | invalid`, et un `console.warn` structuré avec la raison et la
    durée.
  - Le résultat passe dans le payload : l'hydratation reprend la même source, sans second appel.
- **`app/pages/index.vue`** : les tableaux en dur disparaissent. Les props des sections lisent
  `content.<section>`. Kickers, ids, `align` et `navLinks` restent en dur.
- **`SiteFooter.vue`** : reçoit `colophon` et `source`. Il affiche le titre et le texte du
  colophon, le lien GitHub (constante dans `profile`), et un libellé neutre selon la source :
  `cms` donne « Contenu servi par Laravel + Filament », `fallback` et `static` donnent « Contenu
  embarqué ». L'attribut `data-source` sur le colophon porte la valeur exacte. Avec `?debug`,
  `reason` est affichée.
- **Aucun cache Nuxt.** La route `/` reste en `prerender: false`. Un repli n'est donc jamais
  mis en cache, et un contenu à jour est servi dès l'invalidation côté Laravel.

### Tests et CI

| Niveau | Test | Échoue si |
| --- | --- | --- |
| Vitest | `isHomeContent` accepte `shared/home-content.json` | le contenu embarqué ne respecte plus le contrat |
| Vitest | `isHomeContent` rejette une série de variantes (clé manquante, 4e étape, 7 nœuds, `javascript:`, texte trop long) | la garde laisse passer un contenu invalide |
| Vitest | `fetchHome` : `static`, `cms`, `fallback` (timeout, 500, réponse invalide) avec `$fetch` simulé | le repli ou l'indicateur est faux |
| Vitest | `shared/home-content.json` et `backend/database/data/home-content.json` sont identiques | les deux copies divergent |
| PHPUnit | `GET /api/v1/home` après seed : 200, structure, bornes, égalité avec la fixture ; 404 sans ligne ; cache invalidé après enregistrement | l'API ne respecte plus le contrat |
| Playwright | home sans backend : le texte est présent dans le HTML, `data-source="static"` | le chemin sans backend casse |
| Existant | `storyline.spec.ts`, `scrollScenes.spec.ts`, `e2e/home.spec.ts` | la structure a bougé |

Un workflow `.github/workflows/ci.yml` lance, à chaque push et pull request : `npm ci`,
`npm run typecheck`, `npm test`, puis dans `backend/` : `composer install` et
`php artisan test` (SQLite en mémoire). La CI n'appelle jamais une API réelle.

### Constitution et documentation

- Le principe V passe de 1.0.0 à 1.1.0 (MINOR). Il distingue les pages à blocs libres, rendues
  par `BlockRenderer` (articles, et le chemin générique `pages/{slug}`), des pages à structure
  fixe (la home), qui suivent un contrat par section validé par une garde partagée dans
  `shared/`.
- Le README remplace la description du contrat de la home par un renvoi vers
  `shared/homeContent.ts` et la fixture. Le contrat `pages/{slug}` y reste documenté, avec la
  mention qu'il ne sert pas la home.

### Ordre de déploiement et retour arrière

1. Backend d'abord : migration, seed, route, formulaire. Le front actuel ne l'appelle pas, donc
   il n'y a aucun impact.
2. Front ensuite. Si la route manque (404) ou si le backend est en panne, le front bascule en
   repli. L'ordre n'est donc pas bloquant.
3. Retour arrière : revenir au commit front précédent (contenu en dur). Le `down()` de la
   migration ne supprime que la colonne `sections`.

## Alternatives Considered

### Alternative A : pas de CMS, contenu sorti dans un fichier typé du front

*   **Pros** : le plus simple. Aucune API, aucun repli, aucun contrat à synchroniser. Pour un seul
    éditeur qui modifie quelques fois par an, le coût d'édition est le même (modifier un fichier,
    redéployer).
*   **Cons** : ne montre rien de Laravel ni de Filament, alors que c'est le but du projet.
*   **Reason for Rejection** : Rejected by author: le besoin réel est la démonstration de Laravel
    et Filament auprès de recruteurs, pas le gain de temps d'édition.

### Alternative B : `BlockRenderer` générique et structure pilotée par le CMS

*   **Pros** : flexibilité maximale. Le CMS peut ajouter, supprimer ou réordonner des sections, et
    le modèle reste identique à celui des articles.
*   **Cons** : les ids et l'ordre des sections pilotent la storyline WebGL (`STORY`), le décalage
    du canvas (`SHIFT`), l'atterrissage de la nav (`LAND`), `navLinks` et le sticky de Stack. Une
    modification dans Filament pourrait casser l'expérience 3D sans aucune erreur visible. Il
    faudrait faire passer ces réglages dans les données, ou les valider côté backend.
*   **Reason for Rejection** : Rejected by author: la structure reste fixée dans le code, seul le
    contenu vient du CMS.

### Alternative C : page d'erreur visible si l'API échoue

*   **Pros** : une panne du backend se voit tout de suite. Aucun risque d'afficher un contenu
    périmé sans le savoir.
*   **Cons** : un recruteur verrait une erreur à chaque panne ou redémarrage du backend. La
    home, qui ne dépend de rien aujourd'hui, deviendrait aussi fragile que Laravel. Contredit le
    principe V (le repli doit permettre de développer le front sans backend).
*   **Reason for Rejection** : Rejected by author après discussion : remplacé par un repli global,
    un indicateur de source à trois états, un log serveur et un test CI strict.

### Alternative D : réutiliser le formulaire Filament à `Builder` et la colonne `blocks`

*   **Pros** : aucun nouveau formulaire. La ligne `home` et sa colonne existent déjà.
*   **Cons** : le `Builder` permet de réordonner, dupliquer ou supprimer des blocs, ce qui
    contredit la structure fixe. Le format stocké (`[{type, data}]`) ne correspond pas au contrat
    par section, et un contenu enregistré pourrait être rejeté par le front sans que personne le
    voie.
*   **Reason for Rejection** : Rejected by author (revue Goldfish) : une page Filament à champs
    fixes et Repeaters bornés écrit dans une colonne `sections` séparée. L'ancien formulaire
    reste en place pour `pages/{slug}`.

### Alternative E : servir la home via `GET /api/v1/pages/home` avec un champ `sections`

*   **Pros** : pas de nouvelle route. Le modèle et le contrôleur existants sont réutilisés.
*   **Cons** : la même route renverrait deux formes différentes selon le slug (`blocks` pour les
    pages génériques, `sections` pour la home). Le contrat devient ambigu pour le front, pour les
    tests et pour un futur backend.
*   **Reason for Rejection** : Rejected by author: une route dédiée `GET /api/v1/home`, et
    `pages/{slug}` garde une seule forme.

### Alternative F : modèle singleton `HomeContent` dans une table dédiée

*   **Pros** : le modèle porte un nom explicite, sans colonnes inutilisées (`blocks`, `seo`) pour
    la home.
*   **Cons** : une table et un modèle de plus pour une seule ligne. Duplique le rôle de `Page`.
*   **Reason for Rejection** : Rejected by author: une colonne JSON `sections` sur le modèle
    `Page` existant.

### Alternative G : repli section par section

*   **Pros** : une seule section invalide ne fait pas perdre le contenu CMS des autres.
*   **Cons** : demande un état « mixte » pour l'indicateur, la liste des sections en repli, et
    plus de cas de test. Une page qui mélange contenu CMS et contenu embarqué est difficile à
    diagnostiquer.
*   **Reason for Rejection** : Rejected by author: repli global, tout ou rien.

### Alternative H : cache côté Nuxt (`routeRules` `swr` ou fonction en cache Nitro)

*   **Pros** : moins d'appels à Laravel, et la home reste rapide même si le backend ralentit.
*   **Cons** : risque de mettre en cache un rendu de repli. Une modification dans Filament
    n'apparaît qu'après expiration. C'est du code Nuxt, moins visible pour la démonstration
    Laravel.
*   **Reason for Rejection** : Rejected by author: cache Laravel invalidé à l'enregistrement dans
    Filament.

### Alternative I : JSON Schema et champ `version` dans le contrat

*   **Pros** : un format standard de description, lisible par d'autres outils et d'autres
    langages.
*   **Cons** : un fichier de plus à garder aligné avec la garde TS et le test Laravel. Un champ
    `version` qui n'est vérifié nulle part ne protège rien.
*   **Reason for Rejection** : Rejected by author: fixture JSON seule, vérifiée par Vitest et
    PHPUnit.

### Alternative J : supprimer l'ancien chemin `pages/{slug}`

*   **Pros** : dépôt sans contrat mort. Aucun risque de confusion entre les deux contrats pour un
    lecteur.
*   **Cons** : il faudrait recréer une route si une autre page devait être servie plus tard.
*   **Reason for Rejection** : Rejected by author: le chemin reste tel quel, et sa documentation
    dit qu'il ne sert pas la home.

--------------------------------------------------------------------------------

### Additional Resources

*   Brief : `specs/001-home-cms/reviews/goldfish-raw/concepts_brief.md`
*   Revue Goldfish brainstorm : `specs/001-home-cms/reviews/2026-12-17-goldfish-brainstorm.md`
*   Constitution : `.specify/memory/constitution.md` (principes I, V, VI)

*Drafted with EGM*
