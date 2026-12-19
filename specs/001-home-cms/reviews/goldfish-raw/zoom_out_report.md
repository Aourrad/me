# Rapport de revue Goldfish : Zoom Out initial (étape 5)

**Cible :** `/Users/aourrad/Documents/amirouche/nuxt-app/docs/designs/home-cms.md` (lignes 1-421)
**Date :** 2026-12-18

## État des reviewers

| Reviewer | État |
| --- | --- |
| `egm-zoom-out` | terminé |
| `egm-inventive-catalyst` | terminé |

**Bilan :** 0 Blocker, 5 Major, 6 Nit (après fusion des doublons).

Le zoom-out juge que le design répond bien au vrai problème : montrer Laravel et Filament aux recruteurs sans toucher à la structure WebGL. Il le valide sous réserve des points ci-dessous. Les deux reviewers ont relevé indépendamment trois des mêmes problèmes : la ligne `home` partagée avec l'ancien `PageResource`, les bornes recopiées à trois endroits et la double copie du JSON.

**Remarque sur le contexte fourni :** le chemin `app/components/SiteFooter.vue` n'existe pas. Le fichier se trouve à `app/components/experience/SiteFooter.vue`, et les deux reviewers l'ont lu là. Le design ne donne pas de chemin pour ce fichier, il n'y a donc rien à corriger dans le document.

**Tension entre les deux reviewers, à trancher :** le zoom-out pousse à retirer des pièces (cache Laravel, diagnostics détaillés). L'inventive-catalyst propose au contraire d'en ajouter une (une route Nitro intermédiaire avec un dernier contenu valide et un disjoncteur). Les deux pistes ne s'excluent pas, mais elles tirent dans des sens opposés : c'est à l'auteur de choisir.

---

## Constats par priorité

### 1. La ligne `home` reste modifiable par l'ancien `PageResource` : deux éditeurs, du cache périmé - Severity: Major
* **Reviewer Lens :** `egm-zoom-out`, `egm-inventive-catalyst` (les deux)
* **Affected Scope :** Problème, point 2 (l. 34-37) ; Ancien chemin (l. 244-248) ; Invalidation (l. 234-235) ; Goal « Édition sûre » (l. 57-59) ; Alternatives F et J
* **Discrepancy Description :** `PageResource` liste toute la table `pages`, ligne `home` comprise, et `PageSeeder` continue de faire `updateOrCreate(['slug'=>'home'])` avec les anciens blocs « ÉPURE — Studio ». Après le changement, une même ligne aura des `blocks` périmés, modifiables dans Pages, et des `sections` affichées, modifiables dans la nouvelle page. On aura donc deux éditeurs pour la home dans /admin, dont un qui modifie du contenu que rien n'affiche. Autre risque : depuis Pages, on peut renommer le slug `home` ou supprimer la ligne. Le cache `rememberForever` n'est vidé que sur `saved` avec `slug = home`. Une suppression ou un renommage laisse donc l'ancien contenu servi indéfiniment, et le contrat « 404 sans ligne » (l. 220) devient faux.
* **Rationale & Recommendation :** On peut garder la décision de conserver `pages/{slug}` en retirant seulement le chevauchement :
  - exclure `home` de `PageResource::getEloquentQuery()` (une ligne), et/ou faire semer un autre slug d'exemple par `PageSeeder` ;
  - si le cache est conservé (voir constat 2), le vider aussi sur `deleted` et quand `getOriginal('slug') === 'home'`, puis ajouter au test PHPUnit le cas « suppression, puis 404 ».

  Cela s'écarte un peu de la phrase « l'ancien chemin reste inchangé », que l'auteur doit donc valider.

### 2. Le cache Laravel ne fait rien gagner avec la configuration actuelle - Severity: Major
* **Reviewer Lens :** `egm-zoom-out`
* **Affected Scope :** l. 160-163, 231-235 ; CUJ 2 (l. 121-123) ; ligne PHPUnit (l. 292) ; Alternative H (l. 387-394)
* **Discrepancy Description :** `docker-compose.yml:46` et `backend/.env.example:22` fixent `CACHE_STORE=database`. `Cache::rememberForever('home-content')` lit donc une ligne en base pour éviter d'en lire une autre, cherchée par son slug unique : aucun gain. En échange, le design ajoute un écouteur `Page::saved`, un test d'invalidation et un risque de contenu périmé. Toute écriture qui ne passe pas par l'événement Eloquent `saved` (modification SQL directe, `update()` en requête, suppression) rend le cache périmé pour toujours. Le trafic est celui d'un portfolio personnel, et le design ne montre aucun goulot d'étranglement.
* **Rationale & Recommendation :** Retirer le cache, l'écouteur et le test d'invalidation. `HomeController::show` devient `Page::where('slug','home')->value('sections') ?? abort(404)`. Le CUJ 2 tient toujours (la visite suivante montre la modification), et la partie « cache périmé » du constat 1 disparaît.

### 3. En prod, une base publique vide veut dire « même origine », pas « statique » - Severity: Major
* **Reviewer Lens :** `egm-zoom-out` (rejoint le Nit 1 de l'inventive-catalyst)
* **Affected Scope :** CUJ 4 (l. 135-138) ; Front Nuxt (l. 265-267) ; schéma du flux (l. 174)
* **Discrepancy Description :** `docker-compose.prod.yml:37` fixe `NUXT_PUBLIC_API_BASE: ""` (même origine, derrière l'edge) et `NUXT_API_INTERNAL_BASE: http://api-nginx`. `resolveApiBase()` renvoie donc la base interne en SSR (source `cms`) et `''` dans le navigateur. Le premier chargement est correct grâce au payload. Mais un retour vers `/` en navigation client (par exemple depuis un article via NuxtLink) relance `useAsyncData` avec une base vide. Résultat : source `static`, contenu embarqué au lieu du contenu CMS, et un indicateur faux. `useArticle` a le même défaut latent, que le design recopie.
* **Rationale & Recommendation :** Écrire la règle noir sur blanc. Le plus simple est de fixer `NUXT_PUBLIC_API_BASE=${APP_URL}` en prod, pour que « vide » veuille vraiment dire « pas de backend ». L'autre option est de traiter `''` côté client comme « même origine » quand la base SSR était définie. Il faut ensuite réécrire le CUJ 4 en fonction de la base résolue, et non de la variable d'environnement.

### 4. Les bornes du contrat sont recopiées à trois endroits, et seuls les cas valides sont testés - Severity: Major
* **Reviewer Lens :** `egm-inventive-catalyst` (Major), `egm-zoom-out` (Nit)
* **Affected Scope :** Contrat (l. 197-224) ; Formulaire Filament (l. 236-243, 252-253) ; Tests et CI (l. 284-298, surtout l. 292) ; Alternative I (l. 396-403)
* **Discrepancy Description :** Les bornes (longueurs, nombre d'éléments) sont écrites séparément dans les règles Filament, dans `isHomeContent` et dans les assertions PHPUnit. Le seul lien testé est que la fixture valide passe des deux côtés. Si Filament accepte 401 caractères alors que la garde les rejette, le propriétaire voit « Enregistré », puis le repli global (Alternative G) écarte tout le contenu CMS sans qu'il le sache. Le contrôleur ne revalide rien (l. 233).
* **Rationale & Recommendation :** Les deux reviewers proposent deux remèdes compatibles, du plus léger au plus complet :
  - (zoom-out) PHPUnit ne vérifie que le code 200, l'égalité avec la fixture et le 404, ce qui retire la troisième copie ;
  - (inventive-catalyst) un seul tableau de règles Laravel (par exemple `HomeContentRules::rules()`), utilisé par Filament et par le test, plus des fixtures négatives partagées `shared/home-content.invalid/*.json` (quatrième étape, sept nœuds, `javascript:`, texte trop long, clé manquante), que Vitest (`isHomeContent`) et PHPUnit (`Validator::make`) doivent toutes rejeter. Ce même tableau peut servir à revalider dans `HomeController`.

  Pas besoin de JSON Schema dans un cas comme dans l'autre.

### 5. Le repli est figé au build, et une panne coûte 1500 ms à chaque visite - Severity: Major
* **Reviewer Lens :** `egm-inventive-catalyst`
* **Affected Scope :** Front Nuxt, « Aucun cache Nuxt » (l. 281-282) ; CUJ 3 (l. 125-131) ; Alternative H (l. 387-394) ; Open Question sur le backend en prod (l. 92-94)
* **Discrepancy Description :** Pendant une panne ou un ralentissement du backend, chaque visite attend jusqu'à 1500 ms, et rien n'interrompt les appels suivants. Le contenu de repli est la copie du build : après une modification dans Filament, une panne fait revenir les visiteurs à l'ancien texte, sans prévenir. L'Alternative H est rejetée parce qu'elle risque de « mettre en cache un rendu de repli ». Ce risque disparaît si l'on met en cache la donnée validée plutôt que le rendu.
* **Rationale & Recommendation :**
  - Une route Nitro `server/api/home.get.ts` appelle Laravel (`timeout: 1500`, `retry: 0`) et applique `isHomeContent`.
  - Elle garde en mémoire (`useStorage`) le dernier contenu valide, utilisé avant le contenu embarqué.
  - Un disjoncteur d'environ 30 s après un échec évite de payer 1500 ms à chaque visite.
  - `useHomeContent` appelle cette route en SSR comme côté client.

  Effets de bord utiles : les logs restent côté serveur (Nit 1), plus de CORS pour la home, et le JSON embarqué n'est plus dans le bundle client (Nit 4). Coûts : un fichier et un état en mémoire de plus, un état perdu au redémarrage, jusqu'à 30 s de retard au retour du backend, et un saut réseau de plus. **À mettre en regard de la ligne simplicité du zoom-out** : l'auteur peut aussi accepter le compromis actuel en l'écrivant explicitement dans le document.

---

### Nit 1. « Chaque repli produit un log serveur » est faux en navigation client
* **Reviewer Lens :** `egm-inventive-catalyst`
* **Affected Scope :** Goals, Source visible (l. 62-63) contre Front Nuxt (l. 265-272)
* **Discrepancy Description :** En navigation client, `useAsyncData` lance le fetch dans le navigateur, et le `console.warn` part dans la console du visiteur, pas dans les logs serveur.
* **Rationale & Recommendation :** Écrire « en SSR » dans l'objectif, ou adopter la route Nitro du constat 5.

### Nit 2. La raison des deux copies du JSON n'est pas donnée
* **Reviewer Lens :** `egm-zoom-out`, `egm-inventive-catalyst` (les deux)
* **Affected Scope :** l. 158-162, 261-262, 291
* **Discrepancy Description :** Le lecteur ne voit pas pourquoi `shared/home-content.json` est copié dans `backend/database/data/`. La raison probable est que le contexte de build Docker du backend s'arrête à `./backend`. Sans cette phrase, le test d'égalité ressemble à de l'outillage contre un problème qui n'existe pas.
* **Rationale & Recommendation :** Ajouter une phrase qui donne cette contrainte. Autre option : un seul fichier, `backend/database/data/`, importé par le front, dont le contexte de build est `.`. Le test d'égalité disparaît alors (à vérifier : `.dockerignore` à la racine ne doit pas exclure `backend/`).

### Nit 3. `resolveApiBase` est déjà exportée et auto-importée
* **Reviewer Lens :** `egm-zoom-out`
* **Affected Scope :** l. 265-266
* **Discrepancy Description :** La fonction est déjà exportée par `app/composables/useArticle.ts:207`, et Nuxt l'auto-importe. La phrase « exportée et partagée au lieu d'être dupliquée » laisse croire qu'il y a du travail à faire.
* **Rationale & Recommendation :** Écrire « réutiliser `resolveApiBase` ».

### Nit 4. Le contenu part deux fois au client
* **Reviewer Lens :** `egm-inventive-catalyst`
* **Affected Scope :** Front Nuxt (l. 261-273)
* **Discrepancy Description :** Le JSON embarqué, importé dans le composable, part dans le bundle client, et le même contenu passe aussi dans le payload d'hydratation, même quand la source est `cms`.
* **Rationale & Recommendation :** Charger le JSON embarqué seulement dans la branche de repli (import dynamique), ou côté serveur (constat 5).

### Nit 5. Les diagnostics de repli vont au-delà du besoin d'un seul éditeur, et une question ouverte est déjà résolue
* **Reviewer Lens :** `egm-zoom-out`
* **Affected Scope :** l. 62-63, 92-94, 130-131, 270-272, 279-280
* **Discrepancy Description :** L'enum `reason` (`timeout|http|network|invalid`), le `console.warn` structuré avec la durée et l'affichage `?debug` pèsent lourd pour un portfolio. Par ailleurs, la question ouverte « backend en prod » est déjà tranchée par `docker-compose.prod.yml`, qui déploie `api` et `api-nginx` derrière l'edge et donne `NUXT_API_INTERNAL_BASE` à `web`.
* **Rationale & Recommendation :** Garder le `data-source` à trois états et un simple `console.warn(error)`. Ne garder l'enum que si un test le vérifie. Passer la question ouverte en « Résolu », sous réserve du constat 3.

### Nit 6. Certains détails sont trop bas niveau, et une partie du périmètre pourrait être découpée
* **Reviewer Lens :** `egm-zoom-out`
* **Affected Scope :** l. 102-104, 239-243, 293, 296-298
* **Discrepancy Description :** Les noms de méthodes Filament (`minItems`, `reorderable`) et la nuance sur le retry d'ofetch relèvent du plan Spec Kit. Le nouveau test Playwright pourrait être une assertion de plus (`data-source="static"`) dans `e2e/home.spec.ts`. La CI GitHub Actions est un sujet distinct de cette feature.
* **Rationale & Recommendation :** Renvoyer ces détails au plan, étendre le spec e2e existant au lieu d'en créer un, et sortir la CI PHP dans une petite tâche séparée pour que le travail CMS n'en dépende pas.

---

## Ce que les reviewers n'ont pas vérifié

- La documentation d'ofetch et de Filament 3.2 : les API citées (`->rules()`, `getEloquentQuery`, `useStorage`) n'ont pas été confirmées.
- Le README, `TransformsBlocks`, `scrollScenes.ts`, le contenu de `e2e/home.spec.ts` et le `.dockerignore` à la racine.
