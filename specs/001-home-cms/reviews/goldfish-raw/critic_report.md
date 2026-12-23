# Rapport de revue Goldfish (étape 7, revue critique, tour 1)

**Cible :** `/Users/aourrad/Documents/amirouche/nuxt-app/docs/designs/home-cms.md` (lignes 1-421, fichier entier)
**Standard :** `feature-spec-standard.md` (egm-design, egm-structural) ; persona seule (egm-style)
**Hors périmètre, à la demande :** l'absence de « Detailed Implementation Plan » n'est pas relevée (le découpage est confié à Spec Kit).

## État des reviewers

| Reviewer | Statut | Constats bruts |
| --- | --- | --- |
| `egm-design` | completed | 1 Blocker, 10 Major, 6 Nit |
| `egm-structural` | completed | 0 Blocker, 6 Major, 5 Nit |
| `egm-style` | completed | 2 Blocker, 5 Major, 10 Nit |

Aucun reviewer n'a échoué ; aucune relance n'a été nécessaire.

## Comment lire ce rapport

Chaque reviewer garde ses identifiants stables (`<reviewer>-r1-<n>`, numérotés comme dans son rapport brut). Quand plusieurs reviewers signalent le même problème, ils sont regroupés en un seul constat qui liste tous les identifiants. La gravité retenue est celle du synthétiseur, après recoupement : deux Blockers de `egm-style` sont ramenés à Major (voir C-04 et C-10), parce qu'il s'agit de formulation et non d'un défaut de conception.

Bilan après déduplication : **1 Blocker, 13 Major, 13 Nit.**

Vérification faite par le synthétiseur : `resolveApiBase` est bien déjà exportée par `app/composables/useArticle.ts:207` et utilisée par `JournalPreview.vue`, `pages/articles/index.vue` et `pages/articles/[slug].vue` (confirme `style-r1-2`).

---

## Blocker

### C-01. En navigation côté client, la home bascule à tort sur le contenu embarqué en production
* **Identifiants :** `design-r1-1`, `structural-r1-5` (lié : `design-r1-15`, `style-r1-13`, voir C-24)
* **Lignes :** 62-63, 135-138, 173-174, 265-267, 273
* **Constat :** le design ne traite que le premier rendu SSR. Quand un visiteur revient sur `/` depuis `/articles/...`, `useAsyncData` relance `fetchHome` dans le navigateur. Là, `resolveApiBase` renvoie la base publique, qui vaut `""` en prod (`docker-compose.prod.yml`, ligne 37, commentaire « même origine (edge) côté client »). Le design lit cette chaîne vide comme « pas de backend » et sert donc `source: 'static'` avec le libellé « Contenu embarqué », alors que le CMS fonctionne. Les objectifs « Source visible » et « Contenu servi par le CMS » sont cassés à chaque navigation interne.
* **Recommandation :** distinguer « pas de backend » de « même origine ». Côté client, une base publique vide doit donner le chemin relatif `/api/v1/home` ; ou bien réutiliser le payload SSR avec `getCachedData`. Ajouter un cas Vitest « client, base publique vide, prod ». Le comportement par défaut de `getCachedData` dans Nuxt n'a pas été vérifié par les reviewers : à confirmer pendant `/speckit.plan`.

---

## Major

### C-02. Les champs `ia.hub` et `ia.nodes` n'ont pas de bornes
* **Identifiants :** `design-r1-10`, `structural-r1-3`, `style-r1-6`
* **Lignes :** 210-211 (voir aussi 95-97, 218, 222, 242)
* **Constat :** `hub: { k, h, p, tags }` et `nodes: [ { k, h, p, tags } ]` n'ont aucune borne `str(min..max)`, alors que tous les autres champs en ont. La ligne 218 dit qu'une longueur hors bornes invalide tout le payload, et la ligne 242 aligne le `maxLength` de Filament sur le contrat : pour ces champs, la garde, le test PHPUnit et le formulaire n'ont rien sur quoi s'accorder. Comme `#ia` fait 100vh (`index.vue`, l. 575-585), un texte long déborde.
* **Recommandation :** écrire les bornes (par exemple `k: str(1..40)`, `h: str(1..80)`, `p: str(1..300)`, `tags` borné) et les inclure dans la vérification visuelle prévue au plan.

### C-03. La règle `lien` accepte les URL relatives au protocole (`//evil.example`)
* **Identifiants :** `design-r1-4`, `structural-r1-4` (signalé aussi hors périmètre par `egm-style`)
* **Lignes :** 215, 243 (voir aussi 121, 289)
* **Constat :** « commençant par `/` » laisse passer `//evil.example/...`, que le navigateur traite comme un lien externe. Cela contredit l'intention « jamais http: » et le principe VI de la constitution (validation aux frontières).
* **Recommandation :** définir `lien` comme `https://…`, ou `/` non suivi de `/` (`^/(?!/)`), ou `#…`. Ajouter `//x` aux variantes rejetées (l. 289). Envisager de restreindre `img` à `/` pour ne charger aucune image tierce.

### C-04. Le problème annonce du code mort que la solution conserve
* **Identifiants :** `design-r1-7`, `style-r1-1` (Blocker chez style, ramené à Major)
* **Lignes :** 31-37, comparées à 46-48, 68-71, 105, 244-248, 405-411
* **Constat :** la section Problème dit qu'un recruteur voit « deux modèles incompatibles et du code mort », et que `useCmsPage` n'est appelé nulle part. Le design garde pourtant `pages/{slug}`, `PageResource`, `PageSeeder` et `useCmsContent.ts`, et n'ajoute que de la documentation. Le rejet de l'alternative J (« il faudrait recréer une route si une autre page devait être servie plus tard ») est spéculatif.
* **Recommandation :** soit reformuler le problème (« un contrat non documenté comme distinct de la home »), soit assumer le code mort dans les Objectifs, soit le supprimer (au minimum `useCmsContent.ts`). Donner à J un coût concret.

### C-05. Les raisons de rejet des alternatives ne respectent pas le standard
* **Identifiants :** `design-r1-8`, `structural-r1-2` (lié : `style-r1-17`)
* **Lignes :** 327, 338, 348, 358, 368, 376, 385, 393, 402, 410
* **Constat :** les dix rejets commencent par « Rejected by author » sans lien vers une discussion, une issue ou une PR, ce que la règle Alternatives du standard interdit. B, E, F, G, H, I et J donnent la solution retenue comme « raison » ; le vrai compromis n'apparaît que dans les Cons. D cite une « revue Goldfish » sans lien.
* **Recommandation :** retirer l'attribution, ou lier `specs/001-home-cms/reviews/2026-12-17-goldfish-brainstorm.md`. Réécrire chaque raison comme le compromis décisif (pour E : « une route qui renvoie deux formes rend le contrat ambigu pour le front, les tests et un futur backend »).

### C-06. Pas de section Risques et parades
* **Identifiants :** `structural-r1-1`
* **Lignes :** tout le document (matière dispersée en 22-23, 90-97, 310-317)
* **Constat :** le standard exige que les modes de défaillance, les implications de sécurité, les limites et leurs parades soient explicites. Ici, repli, rollback et règles de liens sont éparpillés. Manquent notamment : qui accède à `/admin`, cache périmé si la ligne est écrite hors Eloquent, repli permanent si le backend prod est injoignable, dérive entre règles Filament et garde TS, attente de 1500 ms par requête SSR quand le backend est dégradé.
* **Recommandation :** ajouter une H2 « Risques et parades » entre Plan technique et Alternatives, sous forme de tableau (Risque, Impact, Parade, Risque résiduel), avec une ligne sécurité. Plusieurs constats ci-dessous (C-07, C-08, C-09, C-13) peuvent y être consignés.

### C-07. Trois copies des bornes du contrat sans vérification croisée
* **Identifiants :** `design-r1-2`
* **Lignes :** 57-59, 64-67, 222-224, 239-243, 252-254, 292 ; alternative I en 396-403
* **Constat :** la fixture prouve seulement qu'un document valide passe. Rien ne vérifie que les règles Filament (`maxLength`, `minItems`, formats) correspondent à `isHomeContent`. Si elles divergent (Filament accepte 130 caractères, la garde 120), le propriétaire enregistre sans erreur et chaque visite retombe silencieusement sur le repli. L'affirmation « le formulaire refuse un contenu que le front rejetterait » (l. 59) n'est pas testée.
* **Recommandation :** une liste partagée de variantes invalides (`shared/home-content.invalid.json`), que Vitest fait rejeter par la garde et PHPUnit par les règles de validation Laravel utilisées par la page Filament. Cela reste compatible avec le choix « pas de JSON Schema ».

### C-08. Rien ne prouve que Filament enregistre exactement la forme du contrat
* **Identifiants :** `design-r1-3`, `style-r1-5`
* **Lignes :** 232-233 (« le formulaire garantit déjà la forme »), 236-243 ; voir aussi 199, 218-221, 249-251
* **Constat :** l'état du formulaire n'est pas le contrat. Un champ optionnel vide peut être stocké à `null` (`img: null` alors que la garde attend une clé absente ou un lien valide). Un Repeater peut être indexé par UUID et sérialisé en objet JSON au lieu d'un tableau. Dans les deux cas, la garde rejette tout et le site reste en repli. Le seeder et une écriture directe en base contournent aussi le formulaire. Le test PHPUnit part de la fixture et ne passe jamais par le formulaire. (Comportements Filament 3.2 non vérifiés par le reviewer.)
* **Recommandation :** un test PHPUnit/Livewire qui enregistre via la page Filament puis vérifie que `GET /api/v1/home` renvoie la forme de la fixture ; ou normaliser dans le contrôleur (`array_values` sur les listes, suppression des `null`). Reformuler la l. 233 : « le formulaire et le seeder produisent la forme ; la garde front reste l'autorité finale ».

### C-09. L'invalidation du cache rate la suppression, le renommage du slug et les écritures sans événement
* **Identifiants :** `design-r1-5`
* **Lignes :** 160, 234-235, 249-251 (preuves : `PageResource.php` l. 90 `DeleteBulkAction`, l. 32 `slug` modifiable)
* **Constat :** l'écouteur ne couvre que `saved` avec `slug = home`. Supprimer la ligne depuis la ressource Pages générique, ou renommer son slug, laisse `rememberForever` servir l'ancien contenu indéfiniment ; le cache étant en base, il survit aux déploiements. Un `update()` du query builder dans le seeder n'invalide rien non plus.
* **Recommandation :** oublier la clé `home-content` sur tout `saved` ou `deleted` de `Page` (une seule clé, aucune condition nécessaire). Faire passer le seeder par le modèle ou lui faire appeler `Cache::forget`.

### C-10. La ligne `home` reste visible dans la ressource Pages générique, avec des champs sans effet
* **Identifiants :** `design-r1-6`
* **Lignes :** 228-230, 244-248 ; alternative F en 371-377 ; problème en 34-37
* **Constat :** la ligne `home` apparaît dans la liste « Pages » avec un Builder `blocks` et des champs SEO qui ne font rien, plus la suppression et l'édition du slug. C'est la confusion « deux modèles » que la section Problème dénonce, et c'est ce qui déclenche C-09. F est rejetée parce qu'elle « duplique le rôle de Page », mais la solution retenue fait porter deux rôles à `Page`.
* **Recommandation :** exclure `slug = home` de `PageResource` (une ligne `modifyQueryUsing`), ou rouvrir F en écrivant ce compromis.

### C-11. Des garanties de test ne sont pas appliquées par la CI ou ne peuvent pas détecter la panne
* **Identifiants :** `design-r1-9`, `structural-r1-6` (lié : `style-r1-11`, `style-r1-12`)
* **Lignes :** 55-56, 64-67, 144-146, 293-298
* **Constat :** la CI lance `npm ci`, `typecheck`, `npm test` et `php artisan test`, mais pas Playwright. Le nouveau test « home sans backend » (garantie de CUJ 4) et `e2e/home.spec.ts`, seuls tests capables de détecter un changement de structure, ne bloquent donc jamais une fusion. À l'inverse, `storyline.spec.ts` et `scrollScenes.spec.ts` sont des tests unitaires purs qui ne lisent pas `index.vue` : « passent sans modification » est toujours vrai et ne prouve rien sur la structure.
* **Recommandation :** ajouter un job Playwright (`npm run test:e2e`), ou marquer ces lignes comme exécutées en local et dire pourquoi. Exprimer le critère « structure intacte » via le test e2e (ids et ordre des sections dans le DOM).

### C-12. Le timeout de 1500 ms n'est pas justifié et coûte cher pendant une panne
* **Identifiants :** `design-r1-11`
* **Lignes :** 60, 129, 168, 268
* **Constat :** l'appel passe par le réseau Docker interne vers une réponse en cache, donc quelques dizaines de millisecondes attendues. Si le backend se bloque, chaque visite de la home ajoute 1,5 s au TTFB, sans coupe-circuit (l'alternative H, le cache, est rejetée). La valeur n'a pas de source.
* **Recommandation :** fonder la valeur sur un p99 mesuré de l'appel en cache (probablement 300-500 ms), ou écrire pourquoi 1500 ms est acceptable.

### C-13. « Texte brut uniquement, aucun HTML » n'est appliqué nulle part
* **Identifiants :** `style-r1-7`
* **Lignes :** 199 (voir 239-243, 258-260)
* **Constat :** ni la garde ni les règles Filament ne rejettent le HTML. La vraie protection est le rendu sans `v-html` (principe VI), que le document ne mentionne pas.
* **Recommandation :** écrire « les textes sont rendus par interpolation, jamais via `v-html` ; un HTML éventuel s'affiche tel quel », ou ajouter une règle de garde et une ligne de test.

### C-14. Des objectifs absolus qu'aucun test ne peut vérifier
* **Identifiants :** `style-r1-3`, `style-r1-4`
* **Lignes :** 52-53 (comparé à 183-192) ; 60-61 (et 22-23, 129-131)
* **Constat :** « chaque texte et chaque liste de la home vient de l'API » est contredit par le tableau de frontière, qui garde en code les kickers `§00`-`§05`, les numéros d'étapes, les noms du HUD et toute la section `hero`. « Aucun visiteur ne voit d'erreur » promet plus que le repli, qui ne couvre que fetch, HTTP, timeout et garde, pas les erreurs de rendu ou d'hydratation.
* **Recommandation :** « chaque texte listé dans la colonne Vient du CMS du tableau » ; « aucune erreur liée à l'API n'est visible », en nommant les quatre raisons (`timeout | http | network | invalid`).

### C-15. Le design annonce comme travail nouveau une fonction qui existe déjà
* **Identifiants :** `style-r1-2` (Blocker chez style, ramené à Major ; vérifié par le synthétiseur)
* **Lignes :** 265-266
* **Constat :** « via une fonction `resolveApiBase` exportée et partagée au lieu d'être dupliquée » laisse croire à un travail et à un risque de duplication qui n'existent pas : la fonction est déjà exportée par `useArticle.ts:207` et utilisée par trois fichiers.
* **Recommandation :** « réutilise `resolveApiBase`, déjà exportée par `useArticle.ts` ». À relire avec C-01 : c'est précisément le comportement actuel de cette fonction qui pose problème côté client.

---

## Nit

### C-16. Amendement de la constitution : niveau de version et rédaction
* **Identifiants :** `design-r1-12`, `structural-r1-10`, `style-r1-14`
* **Lignes :** 72-73, 302-305
* **Constat :** la version appartient à la constitution, pas au principe V. La gouvernance demande MAJOR pour une « redéfinition d'un principe » ; le design dit MINOR sans justifier. Le Sync Impact Report exigé avec tout amendement n'est pas mentionné.
* **Recommandation :** « constitution 1.0.0 → 1.1.0 (MINOR), principe V reformulé, Sync Impact Report joint », en justifiant MINOR comme extension de portée, ou passer en 2.0.0.

### C-17. Unicité de `k` absente du contrat
* **Identifiants :** `design-r1-13`
* **Lignes :** 204-212
* **Constat :** `AiOrchestra` utilise `it.k`, `n.k` et `t` comme clés Vue ; des doublons venant du CMS provoqueraient des collisions.
* **Recommandation :** exiger `k` unique dans chaque liste, dans la garde et dans Filament (`distinct`).

### C-18. Les noms du HUD restent en code alors que les noms d'étapes viennent du CMS
* **Identifiants :** `design-r1-14`
* **Lignes :** 188
* **Constat :** `MethodSection` code en dur `['CADRAGE','ARCHITECTURE','LIVRAISON']` ; si le propriétaire renomme une étape, le HUD la contredit.
* **Recommandation :** dériver les noms de `steps[i].b.toUpperCase()`, ou écrire que l'écart est accepté.

### C-19. La question ouverte sur le backend de production conditionne toute la valeur de la feature
* **Identifiants :** `design-r1-16`
* **Lignes :** 92-94
* **Constat :** si le backend n'est pas déployé, la démo recruteur affiche « Contenu embarqué » en permanence ; « le colophon devra le dire » n'a pas de design.
* **Recommandation :** trancher avant `/speckit.specify` et définir le texte du colophon pour un repli permanent.

### C-20. Petits manques techniques
* **Identifiants :** `design-r1-17`
* **Lignes et constats :**
  * 158-162, 291 : deux copies du JSON avec test d'égalité ; dire pourquoi (le contexte de build Docker du backend est `./backend`, il ne voit pas `shared/`).
  * 22-23, 60-61 : après des éditions Filament, le contenu embarqué prend du retard ; une panne affiche des projets anciens. L'écrire comme limite acceptée.
  * 277 : `profile.github` est le profil du propriétaire, pas l'URL du dépôt ; il faut une constante `profile.repo`.
  * 316-317 : le `down()` de la migration détruit les éditions Filament ; noter « exporter `sections` avant rollback ».
  * 228 : ajouter `sections` à `Page::$fillable` et `$casts` (`backend/app/Models/Page.php`).

### C-21. « Additional Resources » au mauvais niveau de titre
* **Identifiants :** `structural-r1-7`
* **Lignes :** 413-415
* **Constat :** en H3 après la H2 Alternatives, elle se lit comme une onzième alternative.
* **Recommandation :** passer en `##`.

### C-22. Puces mélangées et ressources non cliquables
* **Identifiants :** `structural-r1-8`, `structural-r1-9`
* **Lignes :** puces `*   ` en 3-5, 52-88, 92-105, 111-146, 323-418 contre `- ` en 31-44, 218-224, 228-254, 258-282, 302-308 ; chemins en 417-419 et 358
* **Recommandation :** un seul marqueur de puce. Remplacer les chemins entre backticks par des liens Markdown relatifs (par exemple `[Brief](../../specs/001-home-cms/reviews/goldfish-raw/concepts_brief.md)`).

### C-23. Questions « résolues » mal distinguées, et une encore à confirmer
* **Identifiants :** `structural-r1-11`, `style-r1-9`
* **Lignes :** 99-105 (102-104)
* **Constat :** « Résolu pendant la rédaction : » est un simple paragraphe dans Questions ouvertes. Le retry par défaut d'ofetch y est dit résolu puis « à confirmer dans la doc ».
* **Recommandation :** une H3 « Questions résolues ». Supprimer la réserve, puisque `retry: 0` est passé explicitement.

### C-24. « Log serveur » est faux côté client
* **Identifiants :** `design-r1-15`, `style-r1-13` (conséquence de C-01)
* **Lignes :** 63, 130, 173, 271
* **Constat :** en navigation client, le `console.warn` de `fetchHome` part dans la console du navigateur.
* **Recommandation :** « un `console.warn` (log serveur en SSR) », ou ne logger que sous `import.meta.server`.

### C-25. Formulations subjectives ou de remplissage
* **Identifiants :** `style-r1-8`
* **Lignes :** 23 (« discret »), 28 (« Le vrai besoin est ailleurs. »), 34 (« périmé et trompeur »), 68 (« clairement séparés »), 278 (« neutre »), 323 (« le plus simple »), 332 (« flexibilité maximale »)
* **Recommandation :** remplacer les adjectifs par des faits (l. 23 « un libellé dans le colophon » ; l. 28 à supprimer ; l. 34 « obsolète : décrit une ancienne landing » ; l. 68 « deux contrats séparés et documentés »).

### C-26. Formulations imprécises ponctuelles
* **Identifiants :** `style-r1-10`, `style-r1-15`, `style-r1-16`
* **Lignes et constats :**
  * 129 : « en au plus 1500 ms de plus » n'a pas de référence ; écrire « le délai ajouté par l'appel API est d'au plus 1500 ms ».
  * 312-313 : « aucun impact » est absolu ; écrire « aucun impact visible : le front actuel n'appelle pas la route ».
  * 44 : présent pour une page qui n'existe pas encore ; passer au futur (« sera identique »).

### C-27. Mélange de langues et jargon interne
* **Identifiants :** `style-r1-17`
* **Lignes :** 327, 338, 348, 358, 368, 376, 385, 393, 402, 410
* **Constat :** « Rejected by author: » au milieu d'une prose française, mélange explicite en l. 348, « (revue Goldfish) » en l. 358 opaque pour un nouveau lecteur.
* **Recommandation :** un seul libellé (« Rejeté par l'auteur : ») si le modèle le permet, et un lien vers le fichier de revue à la place de « revue Goldfish ». À traiter avec C-05.

---

## Ce que les reviewers n'ont pas vérifié

* Comportement par défaut de `getCachedData` dans Nuxt (C-01) et retour vers `/` en navigation client depuis les pages articles.
* Sérialisation des Repeaters et stockage des champs vides par Filament 3.2 (C-08).
* Présence éventuelle de Playwright dans une autre CI (C-11).
* `backend/composer.json` (version citée l. 101) et les affirmations sur le README (l. 34-35).
