# Brainstorm Goldfish : contenu de la home servi par Laravel/Filament (structure fixe)

Mode : BRAINSTORM. Date : 2026-12-17. Sept angles lancés en parallèle, aucun ne connaissait le reste de la conversation.

## Statut des reviewers

| Reviewer | Rôle | Statut |
| --- | --- | --- |
| `egm-design` | Skeptical Architect Brainstormer | completed |
| `egm-codebase-details` | Codebase Reuse & Accuracy Brainstormer | completed |
| `egm-zoom-out` | Simplicity & Scope Brainstormer | completed |
| `egm-comprehension` | Naive Reader Brainstormer | completed |
| `egm-implementation-readiness` | Implementation Readiness Brainstormer | completed |
| `egm-structural` | Structural Brainstormer | completed |
| `egm-inventive-catalyst` | Inventive Catalyst Brainstormer | completed |

Bilan : 2 Blockers, 12 Majors, 6 Nits, après dédoublonnage.

## Synthèse

Les sept angles valident l'idée de départ : structure fixée dans le code, contenu servi par Laravel/Filament, contrat indexé par id de section, pas de BlockRenderer pour la home. En revanche, plusieurs points restent à trancher avant `/speckit.specify` :

1. Amender la constitution (principe V).
2. Décider où va la section « comment ce site est construit ». C'est un changement de structure, pas de contenu.
3. Écrire la frontière entre structure et contenu, champ par champ, en tranchant le cas de `profile` et du SEO.
4. Définir le « test CI strict » à partir d'une fixture partagée. La CI ne doit pas appeler une API réelle.
5. Remplacer le Builder Filament et supprimer l'ancien contrat.

Le cache, le repli global et les bornes des listes reviennent chez presque tous les reviewers.

---

## Blockers

### B1. La constitution (principe V) contredit le concept
* **Angles :** les 7.
* **Portée :** `.specify/memory/constitution.md:50-58`.
* **Constat :** le principe V impose « le contrat de blocs typés du README » (`GET /api/v1/pages/{slug}`), un composant par type de bloc rendu via `BlockRenderer`, et des types dans `shared/`. Or ce dossier n'existe pas. Le concept fait l'inverse : un objet indexé par id, sans BlockRenderer pour la home. `/speckit.plan` et `/speckit.analyze` signaleront une non-conformité.
* **Recommandation :** amender le principe V avant `/speckit.specify`, sans toucher au BlockRenderer des articles, et produire le Sync Impact Report. L'amendement distingue deux cas :
  - les pages à blocs libres (articles, rendus par BlockRenderer) ;
  - les pages à structure fixe (home, contrat typé par section).
  
  Créer `shared/` ou corriger le texte de la constitution.
* **Désaccord à trancher :** le niveau de version. `egm-codebase-details` et `egm-design` parlent de MAJOR, puisque la définition d'un principe change (règle l.99). `egm-structural`, `egm-zoom-out`, `egm-comprehension` et `egm-inventive-catalyst` parlent de MINOR, puisqu'un cas s'ajoute.

### B2. La forme stockée de la ligne `pages/home` entre en collision avec le nouveau contrat
* **Angles :** `egm-implementation-readiness` (Blocker). `egm-structural`, `egm-design`, `egm-codebase-details` et `egm-inventive-catalyst` le signalent comme Major.
* **Portée :** `backend/database/migrations/2026_07_30_000001_create_pages_table.php:16`, `backend/app/Filament/Resources/PageResource.php:40-61`, `backend/app/Http/Resources/Concerns/TransformsBlocks.php`, `backend/database/seeders/PageSeeder.php:16-36`.
* **Constat :** la colonne `blocks` stocke le format du Builder Filament (`[{type, data}]`). Ce Builder permet de réordonner, supprimer ou dupliquer des sections, ce qui contredit « structure fixe ». Si on garde la même ligne et le même formulaire, Filament écrira une forme que le front rejettera, et la page restera en repli sans que personne ne s'en aperçoive.
* **Recommandation :** remplacer le Builder par un formulaire à champs fixes : une `Section` ou un onglet (`Tabs`) par id, avec des `Repeater` bornés. Ce formulaire montre aussi mieux Filament qu'un Builder générique. Le reste est à trancher :
  - **Stockage :** une colonne JSON `sections` sur le modèle `Page` existant (`egm-zoom-out`, `egm-design`), ou un modèle singleton `HomeContent` (option citée par `egm-implementation-readiness` et `egm-structural`).
  - **Route :** une route dédiée `/api/v1/home` avec une `HomeResource` (`egm-implementation-readiness`, `egm-structural`, `egm-inventive-catalyst`), ou `GET /api/v1/pages/home` qui renvoie `{ slug, seo, sections: {...} }` (`egm-codebase-details`, `egm-design`). Changer la forme de `pages/{slug}` uniquement pour la home brouillerait le sens de cette route.

---

## Majors

### M1. La nouvelle section « comment ce site est construit » change la structure
* **Angles :** les 7.
* **Portée :** `app/pages/index.vue:72-79` (`navLinks`, qui alimente `sectionTops`, le scroll-spy, le rail, la navigation clavier et le footer), `app/pages/index.vue:151-154`, `app/pages/index.vue:386-391` (wrapper `.hold` de Stack, juste avant la révélation du footer), `app/composables/storyline.ts:25-34` (`STORY` indexé de 0 à 5), `test/storyline.spec.ts`, `test/scrollScenes.spec.ts`.
* **Constat :** ajouter un 7e id dans `navLinks` décale la storyline WebGL. Placer la section après Stack casse l'enchaînement entre `.hold` et le footer.
* **Options :**
  - **A, recommandée par `egm-zoom-out`, `egm-design`, `egm-codebase-details` et `egm-inventive-catalyst` :** un colophon dans `SiteFooter`, ou un encart sous Stack, hors `navLinks`. On ne touche ni à `STORY`, ni à `SHIFT`, ni à `LAND`. L'item LARAVEL de Stack peut renvoyer vers ce colophon.
  - **B :** une vraie section après Stack. `egm-structural` propose d'ajouter `[6, 1]` à `STORY`. Il faut alors mettre à jour `navLinks`, le footer et les tests storyline et scrollScenes.
* **Recommandation :** trancher avant d'écrire le contrat, et traiter l'ajout comme une tâche de code séparée. L'indicateur de source et le lien GitHub sont fixés dans le code. Seuls les textes de la section viennent du CMS.

### M2. La frontière entre structure et contenu n'est pas écrite
* **Angles :** `egm-comprehension`, `egm-structural`, `egm-codebase-details`, `egm-design`, `egm-zoom-out`, `egm-inventive-catalyst`, `egm-implementation-readiness`.
* **Portée :** `app/pages/index.vue:14-44, 346-348`, `app/utils/profile.ts:1-15` (« SOURCE UNIQUE » du hero, du footer, du SEO et du JSON-LD).
* **Constat :** plusieurs éléments ne sont classés nulle part : les kickers numérotés (`§02 · PROJETS`), les libellés de `navLinks`, `align`/`invert`, `cursor-color="#6C4BFF"`, `href: '#projets'`, les noms d'étapes du HUD de la Méthode, le titre du hero (tiré de `profile.name`) et le SEO. Le principe I demande des métadonnées SEO tirées du contenu, CMS ou repli.
* **Recommandation :** ajouter au design un tableau section × champ, avec une colonne par source : code, CMS ou `profile`. Proposition commune des reviewers :
  - **Dans le code :** ids, ordre, numéros §, `align`/`invert`, `SHIFT`/`LAND`, libellés de nav, identité `profile` (nom, rôle, e-mail, liens, JSON-LD).
  - **Dans le CMS :** prose, titres et leads des sections, listes, tags.
  
  `egm-design` insiste sur un point : pas de demi-mesure pour `profile`, il reste entièrement dans le code ou passe entièrement au CMS. Le design doit aussi dire si `seo` fait partie du contrat home.

### M3. Le « test CI strict » n'a ni CI ni API à tester
* **Angles :** les 7.
* **Portée :** pas de `.github/workflows/`, pas de `backend/tests/`, pas de `shared/`. Les seuls tests existants sont `test/*.spec.ts` et `e2e/home.spec.ts`. Constitution l.64 : tests et typecheck avant le merge.
* **Constat :** la CI ne lance pas Laravel. Un test contre l'API de production serait instable et lié au déploiement. Et comme le contenu de production est modifié dans Filament après le déploiement, la CI ne le voit jamais. Ce qui protège vraiment la production, c'est la validation du formulaire Filament et la validation à l'exécution côté Nuxt (`egm-design`).
* **Recommandation :** une fixture de contrat unique dans `shared/` (par exemple `shared/fixtures/home.json`), sur laquelle s'appuient plusieurs tests :
  - **Laravel :** un test Feature PHPUnit ou Pest. Après le seed, la route home doit respecter la fixture : `assertJsonStructure` plus les bornes. C'est aussi du code Laravel visible par un recruteur.
  - **Vitest :** la garde TS accepte la fixture et le contenu de repli, et rejette des variantes invalides. Un champ invalide doit faire basculer la page entière en repli.
  - **e2e :** un cas « API absente » qui vérifie le repli et l'indicateur (`egm-codebase-details`).
  - **CI :** un workflow GitHub Actions minimal (`npm run typecheck`, `npm test`, `php artisan test`), à inclure dans le périmètre.
* **Option à trancher :** un drapeau du type `NUXT_CMS_STRICT=1` qui lève une erreur au lieu de basculer en repli, pour l'e2e (`egm-implementation-readiness`). La fixture JSON est la preuve que le contrat ne dépend pas du backend : un backend Rust devra passer le même test.

### M4. Validation : garde écrite à la main, bornes des listes, texte brut
* **Angles :** `egm-design`, `egm-implementation-readiness`, `egm-comprehension`, `egm-inventive-catalyst`, `egm-structural`, `egm-codebase-details`.
* **Portée :** `app/components/home/MethodSection.vue:9-10, 20` (3 étapes exactement : `stageNames` en dur, `Math.min(2, …)`), `app/components/home/AiOrchestra.vue:24` (le calcul dépend de `nodes.length`), `useArticle.ts:219` (le chemin des articles ne valide rien), constitution l.80 (pas de nouvelle dépendance pour quelques lignes).
* **Recommandation :**
  - Une fonction de garde TS pure dans `shared/`, sans zod. Elle est utilisée à l'exécution pour décider du repli, et dans les tests.
  - Les champs obligatoires et les longueurs maximales sont écrits explicitement.
  - Les cardinalités vont dans le contrat : `steps` compte exactement 3 éléments (un tuple), les nœuds IA sont bornés (par exemple de 3 à 7). Les mêmes `minItems`/`maxItems` sont appliqués sur les Repeaters Filament.
  - Les noms d'étapes du HUD restent dans le code ou deviennent des champs, à trancher.
  - Texte brut uniquement, sans HTML venu du CMS, sans `v-html` (principe VI).

### M5. Granularité du repli et états de l'indicateur
* **Angles :** `egm-implementation-readiness` (Blocker), `egm-comprehension`, `egm-structural`, `egm-design`, `egm-inventive-catalyst`.
* **Constat :** le concept ne dit pas si une seule section invalide fait basculer toute la page.
* **Recommandation majoritaire :** un repli global, tout ou rien. L'indicateur reste binaire et le test reste simple.
* **Avis contraire :** `egm-inventive-catalyst` propose un repli section par section, que l'objet indexé permet, avec un indicateur qui liste les sections venues du repli. Cela demande de définir un état « mixte ».
* **À ajouter :** `egm-implementation-readiness` propose un troisième état, `static`, quand aucun backend n'est configuré en dev (`nuxt.config.ts:27`, `apiBase` vide). Un fonctionnement normal en dev ne doit pas être étiqueté « repli ».

### M6. Délai, nouvel essai, payload SSR et hydratation
* **Angles :** `egm-codebase-details`, `egm-implementation-readiness`, `egm-comprehension`, `egm-structural`, `egm-design`.
* **Portée :** `app/composables/useArticle.ts:207-223` (`resolveApiBase`, base interne en SSR, base publique côté client), `app/components/home/JournalPreview.vue:7-8` (`useAsyncData`).
* **Recommandation :**
  - Réutiliser le modèle des articles plutôt que créer une couche : un seul `fetchHome(base)` appelé dans `useAsyncData('home', …)` avec une clé stable. Le client réutilise ce que le serveur a chargé, et le texte reste dans le HTML (principe I).
  - Une seule valeur de délai, nommée et chiffrée (par exemple `timeout: 1500`), passée par l'option native de `$fetch`. Le code actuel n'a aucun délai. `egm-design` propose environ 800 ms si un cache est en place (M7), puisque l'appel interne `http://api-nginx` (`docker-compose.prod.yml:38`) reste rapide.
  - `retry: 0` : selon `egm-implementation-readiness`, ofetch referait d'office un essai sur les GET, ce qui doublerait le délai. C'est à vérifier dans la doc.
  - Le fetcher renvoie `{ content, source, reason? }`. `source` est calculé par le front et ne fait pas partie du contrat API. Il passe par le payload pour que l'indicateur soit identique entre le SSR et l'hydratation.
  - Même délai et même repli quand on revient sur `/` depuis un article (fetch côté client).

### M7. Pas de cache : chaque rendu SSR appelle Laravel
* **Angles :** `egm-design`, `egm-zoom-out`, `egm-implementation-readiness`, `egm-inventive-catalyst`.
* **Portée :** `nuxt.config.ts:67-69` (`'/': { prerender: false }`).
* **Constat :** le contenu change quelques fois par an, mais chaque visite paie un aller-retour vers Laravel. Si le backend est en panne, chaque visiteur attend jusqu'au délai maximal, recruteurs compris.
* **Recommandation :** un cache natif, sans dépendance, au choix :
  - `routeRules: { '/': { swr: … } }` ;
  - `defineCachedFunction` dans `server/` ;
  - `Cache::rememberForever` côté Laravel, invalidé à l'enregistrement dans Filament.
  
  Règle à respecter : ne jamais mettre en cache un rendu de repli, ou lui donner une durée très courte. Avec un cache, le JSON statique ne sert plus qu'au démarrage à froid sans API (`egm-inventive-catalyst`). L'API exacte du cache Nitro n'a pas été vérifiée dans la doc.

### M8. Le contenu existe en double, repli Nuxt et seeder Laravel
* **Angles :** `egm-zoom-out`, `egm-implementation-readiness`, `egm-inventive-catalyst`, `egm-codebase-details`.
* **Portée :** `app/pages/index.vue:85-112`, `backend/database/seeders/PageSeeder.php`.
* **Constat :** les deux copies vont diverger, et l'indicateur ne montrera plus de différence lisible.
* **Recommandation :** un seul fichier JSON (par exemple `shared/home.content.json`) sert de repli Nuxt, de données au seeder (`json_decode`) et de fixture aux tests TS et PHP. Le typecheck garantit que le repli respecte le contrat. À vérifier : le contexte de build Docker de `backend/` doit voir ce fichier. Sinon, garder une copie et ajouter un test d'égalité, en le notant comme raccourci assumé.
* **Lié :** le seeder utilise `updateOrCreate` (`PageSeeder.php:16`). Relancé en production, il écraserait les modifications faites dans Filament. Il faut le lancer une seule fois, ou passer à `firstOrCreate`.

### M9. L'ancien contrat est trompeur et doit être supprimé dans la même feature
* **Angles :** les 7.
* **Portée :**
  - `app/composables/useCmsContent.ts:12-42` : `CmsBlock`, `useCmsPage` jamais appelé.
  - `README.md:47-85` : contrat de blocs, TODO « BlockRenderer pour index.vue ».
  - `backend/app/Http/Resources/PageResource.php:9` : se dit « miroir de CmsPage ».
  - `backend/database/seeders/PageSeeder.php` : ids `s0`/`s1`, « ÉPURE — Studio ».
  - `HANDOFF.md`, `backend/routes/api.php` : commentaires sur l'ancien contrat.
  - Le commentaire « Contenu provisoire » dans `index.vue`.
* **Constat :** un recruteur qui lit le dépôt verra deux contrats incompatibles, soit l'inverse du but recherché. Deux classes s'appellent aussi `PageResource` (Http et Filament).
* **Recommandation :**
  - Supprimer `useCmsContent.ts`.
  - Remplacer la section du README par un lien vers le contrat dans `shared/`, sans le recopier.
  - Corriger le docblock PHP.
  - Réécrire le seeder à partir du contenu actuel.
  - Réécrire le commentaire d'`index.vue` : ce contenu devient le repli officiel.
  - `TransformsBlocks` ne sert plus à la home.

### M10. Pour un recruteur, la démonstration passe surtout par le code Laravel
* **Angles :** `egm-zoom-out`, `egm-comprehension`, `egm-design`, `egm-inventive-catalyst`.
* **Constat :** aujourd'hui, le backend n'a ni tests, ni validation, ni seeder à jour. Une infrastructure Nuxt solide (délai, repli) se voit moins que des tests Laravel. Et si le backend n'est pas déployé publiquement, la page affichera toujours le repli : la section « comment ce site est construit » affirmerait alors une chose fausse.
* **Recommandation :**
  - Mettre l'effort sur le backend : formulaire Filament typé et borné, `JsonResource`, test Feature, seeder à jour.
  - Dire dans le design où et comment le backend est hébergé en production (`docker-compose.prod.yml` laisse penser qu'il l'est, sans que ce soit vérifié).
  - Mettre le lien GitHub vers `backend/` dans la section, quelle que soit la source du contenu.

### M11. Observabilité : le repli est silencieux
* **Angles :** `egm-codebase-details`, `egm-inventive-catalyst`.
* **Portée :** les `catch {}` vides de `useArticle.ts:220` et `:230`.
* **Constat :** avec un seul éditeur qui passe quelques fois par an, une API qui bascule en permanence sur le statique peut passer inaperçue pendant des mois.
* **Recommandation :**
  - Un `console.warn` structuré en SSR (`home-content fallback reason=timeout|http|invalid`, avec la durée en ms).
  - L'indicateur visible sur la page.
  - Le détail de la raison derrière le flag `?debug` existant (`useDebugFlag`, `index.vue:47`).
  - Pas de télémétrie en plus.

### M12. Sécurité aux frontières
* **Angles :** `egm-design`, `egm-implementation-readiness`.
* **Portée :** les `href` des projets (`index.vue:86-88`), le futur lien GitHub, `/admin` exposé par l'edge (`docker-compose.prod.yml:4`).
* **Recommandation :**
  - N'accepter que des liens relatifs (`#…`, `/…`) ou en `https:`, à la fois dans Filament et dans la garde TS, pour bloquer `javascript:`.
  - Texte uniquement en interpolation.
  - Dépôt public : vérifier que `.env` est ignoré, protéger `/admin` avec un compte fort et une limite de tentatives.

---

## Nits

### N1. L'indicateur de source peut devenir la démonstration
* **Angles :** `egm-design`, `egm-comprehension`, `egm-inventive-catalyst`, `egm-zoom-out`.
* **Constat :** afficher « repli statique » devant un recruteur revient à signaler une panne.
* **Recommandation :** un libellé neutre et lisible, par exemple « Contenu servi par Laravel + Filament · mis à jour le JJ/MM » ou « Source : contenu embarqué ». Ajouter un `data-source` pour les tests. Pas de composant dédié.

### N2. « Indépendant du backend » ne demande pas de couche en plus
* **Angles :** `egm-zoom-out`, `egm-comprehension`, `egm-inventive-catalyst`.
* **Recommandation :** le contrat, c'est le JSON documenté et sa fixture. Pas d'OpenAPI, pas d'abstraction, pas de génération de code.
* **Divergence :** `egm-design` et `egm-inventive-catalyst` proposent en plus un JSON Schema dans `shared/` et un champ `version: 1`. `egm-comprehension` n'accepte un champ `version` que s'il est vérifié quelque part. `egm-zoom-out` juge qu'un JSON stable suffit.

### N3. Le délai doit être un nombre précis
* **Angle :** `egm-structural`.
* **Recommandation :** écrire par exemple 1500 ms dans le design, pas « 1 à 2 s ».

### N4. Découpage du futur document de design
* **Angle :** `egm-structural`.
* **Recommandation :**
  - **Spec :** le quoi. Récits du visiteur, du propriétaire dans Filament et du recruteur. Critères d'acceptation : repli en cas d'erreur, d'invalidité ou de délai dépassé ; indicateur ; échec de la CI si le contenu est invalide ; texte présent dans le HTML SSR.
  - **Design :** les sections dans l'ordre. Contexte et but ; Hors périmètre ; Conformité à la constitution ; Frontière structure/contenu ; Contrat ; Couches et emplacements ; Backend ; Comportement d'échec ; Tests et CI ; Migration et nettoyage.

### N5. Ordre de déploiement et retour arrière
* **Angle :** `egm-implementation-readiness`.
* **Recommandation :**
  - Déployer le backend d'abord (migration, seed, route), puis le front. Le front tolère un 404 en basculant sur le repli.
  - Le `down()` de la migration ne touche que la nouvelle colonne ou la nouvelle table.

### N6. Vocabulaire
* **Angle :** `egm-comprehension`.
* **Recommandation :** remplacer « backend-agnostic » par « le contrat est un fichier JSON documenté, indépendant de Laravel ».

---

## Contradictions et résolutions (angle inventif)

| Contradiction | Résolution proposée |
| --- | --- |
| Constitution par blocs contre objet indexé | Séparer les deux cas dans le principe V : blocs pour les articles, sections indexées pour la home (B1). |
| Structure figée contre Builder Filament modifiable | Formulaire à onglets fixes, Repeaters bornés (B2, M4). |
| CMS vivant contre page qui marche sans CMS | Un JSON partagé pour le repli, le seed et les fixtures, plus un cache du dernier contenu valide (M7, M8). |
| CI stricte contre repli souple | Une seule garde, appliquée de façon stricte en test et souple à l'exécution (M3). |
| Contrat typé contre indépendance du backend | La fixture JSON est le contrat neutre. Les types TS, PHP et Rust s'alignent dessus (N2). |
| Structure figée contre 7e section | Colophon hors storyline, ou section après Stack avec `[6, 1]` (M1). |

## Version minimale qui se dégage

1. Amender le principe V.
2. Laravel : contenu de la home en JSON par id, formulaire Filament typé et borné, ressource, test Feature, seeder à jour.
3. Nuxt : `fetchHome` dans `useAsyncData`, avec un délai chiffré, `retry: 0`, une garde TS dans `shared/`, un repli global, un cache natif et un indicateur à `data-source`.
4. Le bloc « comment ce site est construit » avec le lien GitHub, emplacement à trancher (M1).
5. Supprimer l'ancien contrat, plus un workflow CI minimal.

Hors périmètre, selon les reviewers : CI contre une API réelle, abstraction pour Rust, BlockRenderer pour la home, une table par section.

## Décisions à prendre par l'utilisateur

1. Version de l'amendement : MAJOR ou MINOR (B1).
2. Stockage : colonne JSON sur `Page` ou singleton `HomeContent`. Route : `/api/v1/home` ou `pages/home` (B2).
3. Emplacement de la nouvelle section : colophon hors nav, ou 7e section (M1).
4. Le sort de `profile` et du SEO (M2).
5. Repli global ou par section, et deux ou trois états pour l'indicateur (M5).
6. Cache : Nitro `swr`, `defineCachedFunction` ou cache Laravel (M7).
7. Un JSON partagé entre Nuxt et le seeder, ou une copie avec test d'égalité (M8).
8. JSON Schema et champ `version`, ou fixture seule (N2).

## Points non vérifiés par les reviewers

- Le comportement d'ofetch sur les nouveaux essais et l'API exacte du cache Nitro : rien n'a été vérifié dans la doc.
- La version de Filament, supposée v3.
- Le déploiement réel du backend en production.
- Les composants `ProjectCards`, `StackList` et `SiteFooter`, qui n'ont pas été lus en détail.
- L'accès du build Docker de `backend/` à un fichier placé dans `shared/`.
