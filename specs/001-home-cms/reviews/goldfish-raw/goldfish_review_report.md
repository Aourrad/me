# Goldfish Annotated Review Report

**Status: resolved** — 2026-12-18 : l'auteur a tout accepté. Les 22 corrections sont appliquées à
`docs/designs/home-cms.md`. #2 et #5 sont acceptés, #12 est résolu sans route Nitro (compromis dans
Risques). EGM est abandonné ensuite : pas d'étapes 8 et 9.

**Target:** `docs/designs/home-cms.md` (lignes 1-421, fichier entier)
**Sources :** `zoom_out_report.md` (étape 5, Z-x), `comprehension_report.md` (étape 6, U-x),
`critic_report.md` (étape 7, C-xx). Les doublons entre étapes sont regroupés sous un seul item.
**Date :** 2026-12-18

Vérifications faites par l'Elephant avant classement :

- `docker-compose.prod.yml:37` : `NUXT_PUBLIC_API_BASE: ""` (même origine côté client), confirmé.
- `docker-compose.yml:46` et `backend/.env.example:22` : `CACHE_STORE=database`, confirmé.
- `.dockerignore` à la racine exclut `backend/` du build front (contexte `.`), et le build API a
  pour contexte `./backend`. Aucun des deux ne voit le fichier de l'autre : la double copie du
  JSON est donc nécessaire dans les deux sens.
- `resolveApiBase` est déjà exportée (`app/composables/useArticle.ts:207`), confirmé.
- `playwright.config.ts` lance `npm run dev` : le e2e tourne sans backend, donc en `static`.

Bilan : 22 PROPOSE FIX, 2 CONTEST, 0 ESCALATE, 5 DECLINE. Trois corrections reviennent sur une
décision déjà prise par l'auteur et demandent son accord explicite : **#2** (retrait du cache
Laravel, décision 6 du brief), **#5** (exclure `home` de l'ancien `PageResource` et ne plus la
semer dans `PageSeeder`, contre « tout garder tel quel ») et **#12** (route Nitro ou compromis
assumé).

## Prioritized Findings & AI Suggestions

### [Issue 1] [`design`, `structural`, `zoom-out`, `comprehension`] - Severity: Blocker
*   **Affected Scope:** [Lines 62-63, 135-138, 173-174, 265-273](../../../../docs/designs/home-cms.md#L135-L138) (CUJ 4, Front Nuxt)
*   **Discrepancy Description:** C-01, Z-3, U-4, U-5. En prod, la base publique vide veut dire
    « même origine ». En navigation client vers `/`, le design sert `static` et le contenu
    embarqué alors que le CMS fonctionne.
*   **Rationale:** casse « Contenu servi par le CMS » et « Source visible » à chaque navigation
    interne.
*   ***AI Suggestion:*** PROPOSE FIX
*   ***Justification:*** confirmé dans `docker-compose.prod.yml:37`. Le signal `static` ne doit
    pas dépendre d'une base vide.
*   ***Proposed Edit:***
    *   Location : Front Nuxt (`useHomeContent`), CUJ 4, schéma du flux.
    *   Change : `static` est décidé par l'absence de toute base configurée (ni base interne ni
        base publique, au sens de `runtimeConfig`) et non par une chaîne vide côté client. Côté
        client, une base publique vide signifie « même origine » : l'appel se fait sur le chemin
        relatif `/api/v1/home`. Le résultat est le même en SSR et en navigation client. Ajouter
        un cas Vitest « client, base publique vide, base interne définie → appel relatif ».
        Noter dans Risques que `useArticle` a le même défaut latent, hors périmètre (suivi
        séparé).

### [Issue 2] [`zoom-out`, `design`] - Severity: Major
*   **Affected Scope:** [Lines 160-164, 231-235, 292](../../../../docs/designs/home-cms.md#L231-L235) (Backend, cache)
*   **Discrepancy Description:** Z-2, C-09. Avec `CACHE_STORE=database`, le cache lit une ligne
    en base pour en éviter une autre. L'invalidation rate la suppression, le renommage et les
    écritures hors Eloquent, et le contenu périmé survit aux déploiements.
*   **Rationale:** un mécanisme sans gain qui introduit un risque de contenu périmé.
*   ***AI Suggestion:*** PROPOSE FIX (**revient sur la décision 6 du brief, accord requis**)
*   ***Justification:*** confirmé dans la config. Le trafic d'un portfolio ne justifie pas de cache.
*   ***Proposed Edit:***
    *   Location : Backend (route, invalidation, tests), schéma du flux, CUJ 2, Alternative H.
    *   Change : supprimer le cache, l'écouteur `saved` et le test d'invalidation.
        `HomeController::show` lit `sections` de la ligne `home`, ou répond 404. Ajouter une
        alternative « cache Laravel » rejetée pour ce motif. CUJ 2 : « la visite suivante affiche
        le nouveau texte », sans mention du cache.

### [Issue 3] [`design`, `structural`, `style`, `comprehension`] - Severity: Major
*   **Affected Scope:** [Lines 203-215](../../../../docs/designs/home-cms.md#L203-L215) (Contrat)
*   **Discrepancy Description:** C-02, U-1, U-2. `ia.hub` et `ia.nodes` n'ont pas de bornes, et
    les champs à une lettre (`k`, `h`, `p`, `b`, `d`) ne sont pas définis.
*   **Rationale:** la garde, Filament et un autre backend n'ont rien sur quoi s'accorder.
*   ***AI Suggestion:*** PROPOSE FIX
*   ***Justification:*** lacune de compréhension réelle, ne se conteste pas.
*   ***Proposed Edit:***
    *   Location : bloc du contrat.
    *   Change : `hub` et chaque nœud : `k: str(1..40)`, `h: str(1..80)`, `p: str(1..300)`,
        `tags: [str(1..30)] (0..4)`. Ajouter une ligne de lexique : `k` = étiquette courte
        (surtitre mono), `h` = titre, `p` = paragraphe, `b` = nom de l'étape, `d` = description
        au survol, `hub` = carte centrale de l'orchestrateur.

### [Issue 4] [`design`, `structural`] - Severity: Major
*   **Affected Scope:** [Lines 215, 243, 289](../../../../docs/designs/home-cms.md#L215) (règle `lien`)
*   **Discrepancy Description:** C-03. « commençant par `/` » accepte `//evil.example`.
*   **Rationale:** lien externe déguisé, contraire au principe VI.
*   ***AI Suggestion:*** PROPOSE FIX
*   ***Justification:*** faille de validation aux frontières.
*   ***Proposed Edit:***
    *   Location : définition de `lien`, règle Filament, variantes rejetées.
    *   Change : `lien` = `https://…`, ou `/` non suivi d'un second `/`, ou `#…`. `img` limité
        aux chemins `/…` (aucune image tierce). Ajouter `//x` aux variantes rejetées.

### [Issue 5] [`design`, `zoom-out`, `inventive-catalyst`, `style`, `comprehension`] - Severity: Major
*   **Affected Scope:** [Lines 31-37, 68-71, 244-248, 405-411](../../../../docs/designs/home-cms.md#L244-L248) (Problème, Ancien chemin, Alternative J)
*   **Discrepancy Description:** C-04, C-10, Z-1, U-6. Le problème cite le code mort comme défaut,
    alors que la solution le garde. La ligne `home` reste éditable dans l'ancien `PageResource`
    (Builder et SEO sans effet, slug modifiable, suppression possible), et `PageSeeder` y écrit
    toujours les anciens blocs : deux éditeurs pour la même ligne.
*   **Rationale:** c'est la confusion que le problème dénonce, et elle ouvre la voie aux erreurs.
*   ***AI Suggestion:*** PROPOSE FIX (**modifie « tout garder tel quel », accord requis**)
*   ***Justification:*** l'auteur garde la route et le code, mais le chevauchement sur la ligne
    `home` est un défaut concret et indépendant de cette décision.
*   ***Proposed Edit:***
    *   Location : Ancien chemin, Problème, Goals, Alternative J.
    *   Change : (a) `PageResource` (Filament) exclut la ligne `slug = home` de sa liste.
        (b) `PageSeeder` sème un slug d'exemple (`exemple`) au lieu de `home`. Le reste de
        l'ancien chemin est inchangé. Reformuler le Problème : « un contrat obsolète, non
        distingué de la home ». Ajouter aux Goals une phrase qui assume la conservation de
        `useCmsContent.ts`. Réécrire J avec un coût concret.

### [Issue 6] [`structural`] - Severity: Major
*   **Affected Scope:** tout le document (matière dispersée l. 22-23, 90-97, 310-317)
*   **Discrepancy Description:** C-06. Aucune section Risques et parades.
*   **Rationale:** exigée par le standard feature spec.
*   ***AI Suggestion:*** PROPOSE FIX
*   ***Justification:*** permet aussi de consigner #1, #8, #10, #12 et C-20.
*   ***Proposed Edit:***
    *   Location : nouvelle H2 « Risques et parades » entre Plan technique et Alternatives.
    *   Change : tableau Risque / Impact / Parade / Risque résiduel. Lignes : divergence
        Filament/garde, forme enregistrée par Filament, panne ou lenteur du backend (1500 ms par
        visite), contenu embarqué en retard sur Filament, accès `/admin`, `down()` de la
        migration qui détruit les éditions (exporter avant rollback), `useArticle` même défaut
        que #1.

### [Issue 7] [`design`, `inventive-catalyst`, `zoom-out`] - Severity: Major
*   **Affected Scope:** [Lines 57-59, 222-224, 239-243, 288-292](../../../../docs/designs/home-cms.md#L239-L243) (bornes, tests)
*   **Discrepancy Description:** C-07, Z-4. Bornes écrites dans la garde TS, dans Filament et dans
    PHPUnit, et seuls les cas valides sont testés.
*   **Rationale:** une divergence fait enregistrer sans erreur, puis la page reste en repli sans
    le signaler.
*   ***AI Suggestion:*** PROPOSE FIX
*   ***Justification:*** compatible avec « pas de JSON Schema ».
*   ***Proposed Edit:***
    *   Location : Backend (formulaire, tests), Tests et CI.
    *   Change : un seul jeu de règles Laravel (`HomeContentRules`), utilisé par la page Filament
        et par le test. Une liste partagée de variantes invalides
        (`shared/home-content.invalid.json`, copiée dans `backend/` avec le même test
        d'égalité) : Vitest vérifie que la garde les rejette toutes, PHPUnit vérifie que
        `HomeContentRules` les rejette toutes. PHPUnit ne réécrit plus les bornes.

### [Issue 8] [`design`, `style`] - Severity: Major
*   **Affected Scope:** [Lines 232-243](../../../../docs/designs/home-cms.md#L232-L243) (forme enregistrée par Filament)
*   **Discrepancy Description:** C-08. `null` pour un champ vide, Repeater indexé par UUID :
    l'état du formulaire n'est pas le contrat.
*   **Rationale:** la garde rejetterait tout, et la page resterait en repli.
*   ***AI Suggestion:*** PROPOSE FIX
*   ***Justification:*** comportement de Filament 3.2 à confirmer, mais le risque doit être couvert
    par un test.
*   ***Proposed Edit:***
    *   Location : Backend (formulaire, tests).
    *   Change : remplacer « le formulaire garantit déjà la forme » par « la page Filament
        normalise à l'enregistrement (listes réindexées, champs vides retirés) ; la garde front
        reste l'autorité finale ». Ajouter un test Livewire qui enregistre via la page Filament,
        puis vérifie que `GET /api/v1/home` est accepté par les règles et a la forme de la
        fixture.

### [Issue 9] [`design`, `structural`, `zoom-out`] - Severity: Major
*   **Affected Scope:** [Lines 55-56, 144-146, 293-298](../../../../docs/designs/home-cms.md#L293-L298) (CI)
*   **Discrepancy Description:** C-11, Z-N6. La CI ne lance pas Playwright. Les tests `storyline`
    et `scrollScenes` ne lisent pas `index.vue` et ne prouvent rien sur la structure.
*   **Rationale:** la garantie de CUJ 4 et « structure intacte » ne bloquent jamais une fusion.
*   ***AI Suggestion:*** PROPOSE FIX
*   ***Justification:*** `playwright.config.ts` démarre `npm run dev` sans backend, donc le job e2e
    vérifie le chemin `static`.
*   ***Proposed Edit:***
    *   Location : Goals (« Structure intacte »), Tests et CI.
    *   Change : ajouter un job CI Playwright (`npx playwright install chromium`, puis
        `npm run test:e2e`). Étendre `e2e/home.spec.ts` au lieu de créer un nouveau fichier :
        `data-source="static"`, ids et ordre des sections dans le DOM. Le critère « structure
        intacte » devient ce test e2e.

### [Issue 10] [`design`] - Severity: Major
*   **Affected Scope:** [Lines 60, 129, 168, 268](../../../../docs/designs/home-cms.md#L268) (délai)
*   **Discrepancy Description:** C-12. 1500 ms ne sont pas justifiés, et pendant une panne chaque
    visite paie ce délai.
*   ***AI Suggestion:*** PROPOSE FIX
*   ***Justification:*** la valeur est une décision de l'auteur. Il manque sa raison, pas une
    autre valeur.
*   ***Proposed Edit:***
    *   Location : Front Nuxt, Risques.
    *   Change : justifier : appel réseau interne Docker vers une lecture SQL d'une ligne
        (quelques dizaines de ms attendues), donc 1500 ms ne se déclenchent qu'en cas de panne ;
        valeur à revoir après mesure pendant le plan. Consigner le coût en panne dans Risques.

### [Issue 11] [`style`, `comprehension`] - Severity: Major
*   **Affected Scope:** [Line 199](../../../../docs/designs/home-cms.md#L199) (texte brut)
*   **Discrepancy Description:** C-13, U-12. « Aucun HTML » n'est appliqué nulle part.
*   ***AI Suggestion:*** PROPOSE FIX
*   ***Justification:*** la vraie protection est le rendu sans `v-html` (principe VI).
*   ***Proposed Edit:***
    *   Location : Contrat.
    *   Change : « Les textes sont rendus par interpolation Vue, jamais via `v-html`. Un HTML
        éventuel s'affiche tel quel, sans être interprété. »

### [Issue 12] [`inventive-catalyst`] - Severity: Major
*   **Affected Scope:** [Lines 125-131, 281-282, 387-394](../../../../docs/designs/home-cms.md#L281-L282) (repli figé, coût en panne)
*   **Discrepancy Description:** Z-5. Le repli date du build. Pendant une panne, chaque visite
    attend 1500 ms. Proposition : une route Nitro qui garde le dernier contenu valide, avec un
    disjoncteur.
*   ***AI Suggestion:*** PROPOSE FIX (**choix de l'auteur requis**)
*   ***Justification:*** le constat est valide. La route Nitro ajoute un fichier et un état en
    mémoire. Le zoom-out pousse dans l'autre sens (moins de pièces).
*   ***Proposed Edit:***
    *   Location : Risques, Alternatives.
    *   Change (par défaut) : garder l'architecture actuelle. Consigner le compromis dans Risques
        (repli = contenu du build ; 1500 ms par visite pendant une panne). Ajouter une
        alternative K « route Nitro avec dernier contenu valide et disjoncteur », rejetée pour
        sa complexité face au trafic d'un portfolio. Si l'auteur préfère la route Nitro, le
        Front Nuxt est réécrit autour d'elle.

### [Issue 13] [`design`, `structural`, `style`] - Severity: Major
*   **Affected Scope:** [Lines 323-411](../../../../docs/designs/home-cms.md#L323-L411) (Alternatives)
*   **Discrepancy Description:** C-05, C-27. « Rejected by author » sans lien, la solution
    retenue donnée comme raison, mélange de langues, « revue Goldfish » opaque.
*   ***AI Suggestion:*** PROPOSE FIX
*   ***Justification:*** règle du standard.
*   ***Proposed Edit:***
    *   Location : chaque « Reason for Rejection ».
    *   Change : libellé « Rejeté par l'auteur » avec un lien vers
        `specs/001-home-cms/reviews/2026-12-17-goldfish-brainstorm.md`. Chaque raison devient
        le compromis décisif (par exemple, pour E : « une route qui renvoie deux formes rend le
        contrat ambigu pour le front, les tests et un futur backend »).

### [Issue 14] [`style`] - Severity: Major
*   **Affected Scope:** [Lines 52-53, 60-61](../../../../docs/designs/home-cms.md#L52-L61) (Goals)
*   **Discrepancy Description:** C-14. « Chaque texte vient de l'API » est contredit par le
    tableau de frontière. « Aucun visiteur ne voit d'erreur » promet plus que le repli.
*   ***AI Suggestion:*** PROPOSE FIX
*   ***Justification:*** objectifs non vérifiables tels qu'écrits.
*   ***Proposed Edit:***
    *   Location : Goals.
    *   Change : « chaque texte de la colonne Vient du CMS du tableau de frontière » ; « aucune
        erreur liée à l'API n'est visible (raisons couvertes : timeout, http, network,
        invalid) ».

### [Issue 15] [`style`, `zoom-out`] - Severity: Major
*   **Affected Scope:** [Lines 265-266](../../../../docs/designs/home-cms.md#L265-L266)
*   **Discrepancy Description:** C-15, Z-N3. `resolveApiBase` est présentée comme un travail
    nouveau.
*   ***AI Suggestion:*** PROPOSE FIX
*   ***Justification:*** déjà exportée (`useArticle.ts:207`).
*   ***Proposed Edit:***
    *   Location : Front Nuxt.
    *   Change : « réutilise `resolveApiBase`, déjà exportée par `useArticle.ts`, avec la
        règle de #1 ».

### [Issue 16] [`design`, `structural`, `style`, `comprehension`] - Severity: Nit
*   **Affected Scope:** [Lines 72-73, 302-305](../../../../docs/designs/home-cms.md#L302-L305)
*   **Discrepancy Description:** C-16, U-9. C'est la constitution qui est versionnée, pas le
    principe V. MINOR n'est pas justifié, le Sync Impact Report n'est pas mentionné, et le
    principe V n'est pas résumé.
*   ***AI Suggestion:*** PROPOSE FIX
*   ***Justification:*** l'amendement étend la portée sans retirer la règle des articles, d'où
    MINOR selon la gouvernance.
*   ***Proposed Edit:***
    *   Location : Constitution et documentation, Goals.
    *   Change : « constitution 1.0.0 → 1.1.0 (MINOR : portée étendue, la règle des pages à
        blocs reste inchangée), Sync Impact Report joint ». Ajouter un résumé du principe V
        actuel en une phrase.

### [Issue 17] [`design`] - Severity: Nit
*   **Affected Scope:** [Lines 204-212](../../../../docs/designs/home-cms.md#L204-L212)
*   **Discrepancy Description:** C-17. `k` est utilisé comme clé Vue mais n'est pas déclaré unique.
*   ***AI Suggestion:*** PROPOSE FIX
*   ***Justification:*** un doublon provoquerait des collisions de rendu.
*   ***Proposed Edit:***
    *   Location : Contrat.
    *   Change : `k` unique dans chaque liste (règle `distinct` dans Filament et dans la garde).

### [Issue 18] [`design`, `comprehension`] - Severity: Nit
*   **Affected Scope:** [Line 188](../../../../docs/designs/home-cms.md#L188)
*   **Discrepancy Description:** C-18, U-3. Les noms du HUD sont en dur, alors que `b` (nom
    d'étape) vient du CMS.
*   ***AI Suggestion:*** PROPOSE FIX
*   ***Justification:*** sinon, renommer une étape crée une contradiction visible.
*   ***Proposed Edit:***
    *   Location : tableau de frontière (`methode`).
    *   Change : les noms du HUD sont dérivés de `steps[i].b` en majuscules. Ils sortent de la
        colonne « code ».

### [Issue 19] [`design`, `zoom-out`] - Severity: Nit
*   **Affected Scope:** [Lines 92-94](../../../../docs/designs/home-cms.md#L92-L94)
*   **Discrepancy Description:** C-19, Z-N5. La question « backend en prod » est déjà réglée par
    `docker-compose.prod.yml`.
*   ***AI Suggestion:*** PROPOSE FIX
*   ***Justification:*** `api` et `api-nginx` y sont déployés derrière l'edge.
*   ***Proposed Edit:***
    *   Location : Open Questions.
    *   Change : passer en « Questions résolues », avec renvoi vers #1 pour la base publique.

### [Issue 20] [`design`, `zoom-out`, `inventive-catalyst`, `comprehension`] - Severity: Nit
*   **Affected Scope:** [Lines 158-162, 277, 291, 316-317](../../../../docs/designs/home-cms.md#L158-L162)
*   **Discrepancy Description:** C-20, Z-N2, U-10. La raison des deux copies JSON n'est pas
    donnée. `profile.github` est le profil, pas le dépôt. `down()` détruit les éditions.
*   ***AI Suggestion:*** PROPOSE FIX
*   ***Justification:*** vérifié : `.dockerignore` racine exclut `backend/`, et le contexte de
    l'API est `./backend`.
*   ***Proposed Edit:***
    *   Location : Front Nuxt, SiteFooter, Retour arrière.
    *   Change : phrase sur les deux contextes de build. Nouvelle constante `profile.repo` pour le
        lien du dépôt. « Exporter `sections` avant un rollback de migration. » (L'ajout de
        `sections` à `$fillable` relève du plan, voir #26.)

### [Issue 21] [`structural`, `style`] - Severity: Nit
*   **Affected Scope:** l. 3-5, 31-44, 99-105, 413-419
*   **Discrepancy Description:** C-21, C-22, C-23. « Additional Resources » en H3, puces
    mélangées, chemins non cliquables, « Résolu pendant la rédaction » noyé dans Questions
    ouvertes (avec une réserve contradictoire sur ofetch).
*   ***AI Suggestion:*** PROPOSE FIX
*   ***Justification:*** corrections de forme peu coûteuses.
*   ***Proposed Edit:***
    *   Location : document entier.
    *   Change : `## Additional Resources`, un seul marqueur de puce (`*`), liens Markdown
        relatifs, une H3 « Questions résolues », suppression de la réserve sur ofetch.

### [Issue 22] [`design`, `style`, `inventive-catalyst`, `comprehension`] - Severity: Nit
*   **Affected Scope:** [Lines 63, 130, 173, 271](../../../../docs/designs/home-cms.md#L271)
*   **Discrepancy Description:** C-24, Z-N1, U-4. « Log serveur » est faux en navigation client.
*   ***AI Suggestion:*** PROPOSE FIX
*   ***Justification:*** conséquence de #1.
*   ***Proposed Edit:***
    *   Location : Goals, CUJ 3, Front Nuxt.
    *   Change : « un `console.warn` (log serveur en SSR, console du navigateur en navigation
        client) ».

### [Issue 23] [`style`, `comprehension`] - Severity: Nit
*   **Affected Scope:** l. 17, 23, 28, 34, 44, 55, 68, 129, 278, 312-313, 323, 332
*   **Discrepancy Description:** C-25, C-26, U-7, U-8. Adjectifs subjectifs, formulations
    imprécises, `STORY`/`SHIFT`/`LAND` utilisés avant d'être expliqués, termes internes non
    définis.
*   ***AI Suggestion:*** PROPOSE FIX
*   ***Justification:*** lisibilité.
*   ***Proposed Edit:***
    *   Location : passages cités.
    *   Change : remplacer les adjectifs par des faits. Nommer `STORY`, `SHIFT` et `LAND` dès
        l'Overview, avec leur rôle. Ajouter un court lexique (kicker, HUD, atterrissage de la
        nav, Spec Kit).

### [Issue 24] [`comprehension`] - Severity: Nit
*   **Affected Scope:** [Lines 92-94, 276-279](../../../../docs/designs/home-cms.md#L276-L279)
*   **Discrepancy Description:** U-11. En repli, le texte du colophon peut contredire le libellé
    de source.
*   ***AI Suggestion:*** PROPOSE FIX
*   ***Justification:*** le texte embarqué vient du même JSON que le CMS.
*   ***Proposed Edit:***
    *   Location : SiteFooter.
    *   Change : le corps du colophon décrit l'architecture sans affirmer la source du contenu
        affiché. Seul le libellé de source dit d'où vient le contenu.

### [Issue 25] [`zoom-out`] - Severity: Nit
*   **Affected Scope:** l. 62-63, 130-131, 270-272, 279-280
*   **Discrepancy Description:** Z-N5. L'enum `reason` et `?debug` sont jugés trop lourds.
*   ***AI Suggestion:*** CONTEST
*   ***Justification:*** l'enum est vérifiée par les tests : la ligne « `fetchHome` : static, cms,
    fallback (timeout, 500, réponse invalide) » du tableau Tests et CI distingue les raisons.
    `?debug` réutilise `useDebugFlag`, qui existe déjà. Le coût est faible.
*   ***Proposed Edit:*** aucun.

### [Issue 26] [`zoom-out`] - Severity: Nit
*   **Affected Scope:** l. 102-104, 239-243, 293, 296-298
*   **Discrepancy Description:** Z-N6. Certains détails relèvent du plan, et la CI devrait sortir
    de la feature.
*   ***AI Suggestion:*** CONTEST (partie CI) / DECLINE (partie détails)
*   ***Justification:*** la CI est un objectif écrit du design (Goals, « Contrat testé ») et une
    décision du brief. Les noms de méthodes Filament seront tranchés par `/speckit-plan`.
*   ***Proposed Edit:*** aucun.

### [Issue 27] [`inventive-catalyst`] - Severity: Nit
*   **Affected Scope:** l. 261-273
*   **Discrepancy Description:** Z-N4. Le JSON embarqué part dans le bundle et dans le payload.
*   ***AI Suggestion:*** DECLINE
*   ***Justification:*** quelques Ko. Optimisation à évaluer pendant le plan (import dynamique
    dans la branche de repli).
*   ***Proposed Edit:*** aucun.

### [Issue 28] [`comprehension`] - Severity: Nit
*   **Affected Scope:** l. 130, 163-164, 279-280
*   **Discrepancy Description:** U-12 (reste). Qui active `?debug`, mise en cache d'un 404,
    déclenchement de l'écouteur par le seeder.
*   ***AI Suggestion:*** DECLINE
*   ***Justification:*** avec #2, le cache et l'écouteur disparaissent. `?debug` est public et
    n'expose qu'une raison technique sans donnée sensible.
*   ***Proposed Edit:*** aucun.

### [Issue 29] [`design`] - Severity: Nit
*   **Affected Scope:** l. 228
*   **Discrepancy Description:** C-20 (reste). Ajout de `sections` à `$fillable` et `$casts`.
*   ***AI Suggestion:*** DECLINE
*   ***Justification:*** détail d'implémentation, couvert par « le modèle `Page` la caste en
    `array` » et par le plan Spec Kit.
*   ***Proposed Edit:*** aucun.
