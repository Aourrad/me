# Research

## R1 SYS.MAP
`app/components/home/MethodSection.vue` : « Service métier » et « Informations » portent `beat: 4`, et
`now: beat === n.beat`. **Décision** : 6 temps, `methodState(p)` pure dans `app/utils/method.ts`. Hauteur 400vh
conservée : chaque temps passe de 60 à 50vh. **Écarté** : un sous-index dans le temps 4 (deux sources d'état).

## R2 Stack
`StackList.vue` allume les outils liés (`stack.ts`, champ `with`) ; `:hover` peut ajouter une seconde carte.
**Décision** : un index actif `survol ?? focus ?? choix`, une seule classe, un bouton par carte avec
`aria-pressed`, suppression de `with`.

## R3 Journal
`useArticle.ts` : `if (!base)` renvoie la démonstration ; en production `apiBase` est vide côté navigateur.
**Décision** : API si `cmsEnabled` ou base non vide. `cmsEnabled` seul ne suffit pas : `e2e/seo-cms.spec.ts`
sert des articles avec CMS coupé et base renseignée. Délai 3 s par `AbortSignal` (même raison que
`fetchHome`). `useCmsPage` a le même défaut et aucun appelant : supprimé.

## R4 H1
`SectionBlock` rend toujours un `h2`. **Décision** : prop de niveau, classe `.title` inchangée.

## R5 Footer (reproduit)
Le menu visible en fin de page venait d'un saut arrêté trop tôt : le pied de page était encore recouvert. Le
calcul d'effacement du menu était juste. Reproduit à 1280×720, 10 fois sur 10 :
- « Me contacter » sans WebGL : arrêt à y=7963 au lieu de 9190. La butée de Lenis date d'avant l'allongement de
  la section IA (relecture différée de 250 ms). Avec WebGL, le clic arrive après la relecture.
- `/#contact` (avec et sans WebGL) : arrêt à y=8471, le contenu couvre tout l'écran. Le navigateur défile avant
  que la marge du pied de page existe.

**Décision** : `lenis.resize()` avant chaque saut ; ancre de l'URL rejointe après la première mesure.
L'ancien test « Fin de page » utilisait `toBeInViewport`, qui passe même sur un élément recouvert.

## R6 Lisibilité mobile
`.gl-layer` est à 0,65 d'opacité sous 760 px ; seuls le chapô et certains liens ont un voile. **Décision** :
étendre le voile (`color-mix` sur `--bg`) aux blocs de texte ; mesurer avant de toucher à l'opacité.

**Mesuré** (5e centile des pixels de fond, 360, 390 et 760 px, 2 thèmes) : seuls les surtitres chutaient à cause
des particules (1,4 à 3,6 en clair ; corrects calque 3D masqué). Avec un fond plein sous 760 px, ils passent tous.
Restent quelques textes entre 3,6 et 4,4 (petits libellés gris, cartes) et deux libellés du schéma Méthode
(1,0 à 2,7 à la mesure, lisibles à la capture). Les cartes translucides laissaient aussi passer les particules : fond opaque sous 760 px.

**Hors lot (préexistant)** : au retour d'un article, la position n'est pas restaurée quand la machine est chargée
(`motion.spec.ts`, « la position est restaurée » : 8 échecs sur 10 à 4 processus, avant comme après ce lot ;
10/10 à 1 processus). Probablement la restauration avant l'épinglage de la section IA.

## R7 Contenus
`HomeContentSeeder` ne remplit que si la base est vide ; `ArticleSeeder` et `PageSeeder` réécrivent à chaque
`db:seed`. **Décision** : démonstration hors production ; import additif en simulation par défaut ; versions en
base. **Écarté** : paquet de versionnage (dépendance pour une seule ligne de base).
