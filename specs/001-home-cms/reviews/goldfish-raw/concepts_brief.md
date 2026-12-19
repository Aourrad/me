# Contenu de la home servi par Laravel/Filament (structure fixe)

* **Author:** Amirouche Ourrad
* **Date:** 2026-12-17

## Overview

La home du portfolio (Nuxt 4, SSR, expérience WebGL au scroll) a aujourd'hui tout son contenu
écrit en dur dans `app/pages/index.vue`. Le propriétaire est le seul éditeur et modifie le
contenu quelques fois par an : le CMS ne lui fait pas gagner de temps. Le but réel est de
**montrer la maîtrise de Laravel et Filament à des recruteurs**, via le lien vers le dépôt
GitHub public et une nouvelle section « comment ce site est construit ».

Principe retenu : la **structure** reste dans le code (ordre des sections, ids `hero`, `about`,
`projets`, `methode`, `ia`, `stack`, qui pilotent les formes WebGL, le décalage du canvas,
l'atterrissage de la nav et le menu). Le **contenu** (textes, projets, étapes, nœuds IA, stack,
textes de la nouvelle section) vient du backend Laravel/Filament existant, via un contrat typé
indexé par id de section. Si l'API échoue, est invalide ou trop lente, la page affiche le contenu
embarqué. Un indicateur discret donne la source, et un test CI strict rejette un contenu invalide.

## Analyse

Les sept reviewers Goldfish valident l'idée de départ : structure dans le code, contenu servi par
le CMS, contrat par id, pas de BlockRenderer pour la home. Points relevés :

**Bloquants**

- **La constitution contredit le concept.** Le principe V impose des blocs typés rendus par
  `BlockRenderer` et des types dans `shared/` (dossier vide). Il faut l'amender avant
  `/speckit-specify` en séparant deux cas : les pages à blocs libres (articles, BlockRenderer
  existant) et les pages à structure fixe (home, contrat par section).
- **Le formulaire Filament actuel permet de changer la structure.** `PageResource` (Filament)
  utilise un `Builder` qui permet de réordonner, dupliquer ou supprimer des blocs, et la colonne
  `blocks` stocke ce format. Garder ce formulaire produirait un contenu que le front rejetterait,
  et la page resterait en repli sans que personne le remarque. Remplacement : un formulaire à
  champs fixes (un onglet par section, des Repeaters bornés). Pour un recruteur, ce formulaire
  montre d'ailleurs mieux Filament qu'un Builder générique.

**Points majeurs**

- **La nouvelle section touche la structure.** L'ajouter au menu décale la storyline WebGL
  (`STORY` indexé de 0 à 5). La placer après Stack casse l'enchaînement entre le sticky et la
  révélation du footer. Quatre reviewers recommandent un colophon hors du menu (dans le footer ou
  sous Stack).
- **La frontière entre code et CMS n'est pas écrite.** Kickers numérotés, libellés de nav,
  `align`/`invert`, couleur du curseur, `profile` (nom, rôle, liens, JSON-LD) et SEO ne sont
  classés nulle part. Il faut un tableau section × champ.
- **Il n'existe ni CI ni test backend.** Proposition : une fixture JSON unique dans `shared/`,
  testée côté Laravel (test Feature sur la route) et côté Vitest (la garde accepte la fixture et
  le repli, et rejette des variantes invalides), un cas e2e « API absente », et un workflow
  GitHub Actions minimal. La CI n'appelle jamais l'API réelle. La fixture prouve que le contrat ne
  dépend pas du backend : un futur backend Rust devra passer le même test.
- **Certaines listes ont une taille imposée par la mise en page.** La Méthode exige exactement 3
  étapes, et la disposition des nœuds IA dépend de leur nombre. Les bornes vont dans le contrat,
  dans la garde TS et dans les Repeaters Filament.
- **Le contenu existerait en double** (repli Nuxt et seeder Laravel), et les deux copies
  divergeraient. Proposition : un seul JSON sert de repli, de données au seeder et de fixture.
  Le seeder utilise `updateOrCreate` et écraserait en prod les modifications faites dans Filament.
- **Aucun cache.** Chaque rendu SSR appellerait Laravel, et si le backend est en panne, chaque
  visiteur attendrait jusqu'au délai maximal. Un cache natif suffit (Nitro `swr`, fonction en
  cache côté serveur, ou cache Laravel invalidé à l'enregistrement). Un rendu de repli ne doit
  jamais être mis en cache.
- **Délai et nouvel essai.** Il faut une valeur chiffrée (par exemple 1500 ms) et aucun nouvel
  essai automatique (à vérifier dans la doc d'ofetch). Il faut réutiliser le modèle de
  `useArticle` (base interne en SSR, `useAsyncData` avec clé stable) pour que le texte reste
  dans le HTML et que l'indicateur soit identique entre le SSR et l'hydratation.
- **L'ancien contrat est trompeur pour un recruteur** : `useCmsContent.ts` (jamais appelé),
  section du README, docblock de `PageResource`, seeder « ÉPURE — Studio ». À supprimer ou
  réécrire dans la même feature.
- **Un repli silencieux passe inaperçu pendant des mois.** Il faut un `console.warn` structuré en
  SSR, l'indicateur visible, et le détail de la raison derrière le flag `?debug` existant.
- **Sécurité.** Liens limités à `https:` ou relatifs (dans Filament et dans la garde), texte
  brut uniquement, sans `v-html`, `/admin` protégé, aucun secret dans le dépôt public.
- **La démonstration repose sur le code Laravel.** Formulaire typé, ressource, test, seeder à
  jour. Si le backend n'est pas réellement déployé en prod, la section affirmerait une chose
  fausse : le design doit dire où il est hébergé.

**Contradiction centrale et résolution.** « CMS vivant » contre « page qui marche sans CMS » :
une seule garde de validation, appliquée de façon stricte en test et souple à l'exécution
(repli), plus un JSON partagé qui sert de repli, de seed et de fixture.

## Goals vs. Non-Goals

* **In-Scope Goals:**
  - Contenu de la home (textes, projets, étapes, nœuds IA, stack, textes de la nouvelle
    section) servi par Laravel et édité dans un formulaire Filament à champs fixes et bornés.
  - Contrat JSON par id de section, documenté, avec une fixture dans `shared/` et une garde TS
    sans dépendance.
  - Repli sur le contenu embarqué en cas d'erreur, de contenu invalide ou de délai dépassé, avec
    un indicateur de source et un log serveur.
  - Section ou colophon « comment ce site est construit » avec un lien vers le dépôt GitHub.
  - Tests : Feature Laravel, Vitest sur la garde, e2e sur le repli, plus un workflow CI minimal.
  - Amendement du principe V de la constitution. L'ancien contrat
    `hero/section/services/steps/cta` (`pages/{slug}`, `useCmsContent.ts`) est conservé ; sa
    documentation précise qu'il ne sert pas la home (décision de l'auteur, 2026-12-18).
* **Out-of-Scope Non-Goals:**
  - Contrôle de la structure par le CMS (ordre, ajout ou suppression de sections).
  - BlockRenderer générique pour la home.
  - Réécriture du backend en Rust (le contrat doit seulement la rendre possible).
  - CI contre une API réelle, OpenAPI ou génération de code, une table par section.
  - Changements du chemin CMS des articles.

## Alternatives Weighed

- **Pas de CMS, données sorties dans un fichier typé du front.** Écarté par l'auteur : cette
  option ne montre pas Laravel/Filament, alors que c'est le but.
- **BlockRenderer générique et structure pilotée par le CMS.** Écarté par l'auteur : le couplage
  avec le WebGL (storyline, décalage du canvas, atterrissage de la nav) casserait si le CMS
  réordonnait ou supprimait des sections.
- **Page d'erreur visible si l'API échoue.** Écarté par l'auteur après discussion : un recruteur
  verrait une erreur à chaque panne du backend, et ce choix contredit le principe V (le repli
  doit permettre de développer le front sans backend). Remplacé par repli, indicateur et test
  CI strict.
- **Garder le Builder Filament actuel.** Écarté par la revue : il permet de changer la structure.

## Key Decisions & Staging for Next Steps

Décisions déjà prises :

1. La structure reste dans le code et le contenu vient du CMS.
2. Le contrat est un objet indexé par id de section, sans BlockRenderer pour la home.
3. En cas d'échec, la page bascule sur le contenu embarqué, avec un indicateur discret et un test
   CI strict.
4. Rust est hors périmètre. Le contrat JSON et sa fixture restent indépendants de Laravel.
5. La démonstration passe par le lien GitHub et une section sur la page.

Décisions tranchées après la revue Goldfish (2026-12-18, recommandations acceptées par l'auteur) :

6. **Emplacement :** colophon « comment ce site est construit » sous Stack ou dans le footer,
   hors du menu. `STORY`, `SHIFT`, `LAND` et `navLinks` restent inchangés.
7. **Stockage et route :** colonne JSON `sections` sur le modèle `Page` existant (ligne
   `home`), route dédiée `GET /api/v1/home` servie par une `HomeResource`. `pages/{slug}` garde
   son sens actuel.
8. **Constitution :** amendement MINOR (1.0.0 → 1.1.0) du principe V, qui ajoute le cas « page à
   structure fixe » à côté des pages à blocs (articles).
9. **`profile` et SEO :** restent entièrement dans le code (`app/utils/profile.ts`).
10. **Repli :** global, tout ou rien. Indicateur à trois états : `cms`, `fallback` (API en
    erreur, invalide ou trop lente) et `static` (aucun backend configuré). Exposé en
    `data-source`, avec la raison détaillée derrière `?debug`.
11. **Cache et délai :** cache côté Laravel, invalidé à l'enregistrement dans Filament. Côté
    Nuxt : délai de 1500 ms, aucun nouvel essai automatique, et un rendu de repli n'est jamais
    mis en cache.
12. **Contenu partagé :** le contexte de build Docker de l'API est `./backend`
    (`docker-compose.yml:30`), il ne voit donc pas `shared/`. Une copie du JSON est placée dans
    `backend/` (seeder et test Feature), la source est `shared/` (repli Nuxt et Vitest), et un
    test d'égalité vérifie que les deux copies restent identiques (raccourci assumé).
13. **Contrat :** fixture JSON seule, sans JSON Schema ni champ `version`.

Reste à vérifier pendant le design : retry par défaut d'ofetch, version de Filament (supposée
v3), déploiement réel du backend en prod.
