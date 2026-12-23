# Plan d'implémentation : ÉPURE Motion Experience V2

**Branche** : `002-motion-experience` (à créer avant `implement` ; le dépôt est sur `main`) | **Date** : 2026-12-23 | **Spec** : [spec.md](spec.md)

**Entrées** : [research.md](research.md) (phase 0 Spec Kit, déjà faite), [motion-design-system.md](motion-design-system.md), [performance-budget.md](performance-budget.md).
Pas de `data-model.md` ni de `contracts/` : aucune donnée ni contrat nouveau. Pas de `quickstart.md` : la validation tient dans les critères par phase et le protocole de `performance-budget.md`.

## Résumé

Corriger d'abord ce qui casse la fluidité (décalage au chargement, mouvements liés à la cadence, lissages en série), puis poser les jetons et la chorégraphie à cinq formes, puis la robustesse. Le moteur est modifié sur place, sans réécriture ni nouvelle dépendance.

## Contexte technique

- **Stack** : TypeScript 5.6, Nuxt 4.5.0, Vue 3.5, three 0.171.0, Lenis 1.3.25, SplitType, Atropos.
- **Tests** : Vitest (logique pure, `test/`), Playwright Chromium sur build de production (`e2e/`), tous deux en CI.
- **Cibles** : SC-001 à SC-006 et budget de `performance-budget.md`.
- **Contraintes** : `useExperience.ts` pur ; signatures actuelles inchangées ; `COUNT` inchangé.

## Contrôle constitution

| Principe | Avant | Après conception | Commentaire |
|---|---|---|---|
| I. SSR, contenu dans le DOM | **Non tenu aujourd'hui** | Conforme (phase 1) | sans JS : hero hors écran, étapes de Méthode en `opacity: 0`, footer masqué |
| II. Moteur isolé, client-only | Conforme | Conforme | `dispose()` complété : libération du contexte WebGL |
| III. Accessibilité, mouvement réduit | Partiel (C8, C10) | Conforme (phases 4 et 5) | |
| IV. Performance, dégradation | **Non tenu** (C14) | Conforme avec dérogation D1 | `COUNT` et nombre de nœuds inchangés |
| V. CMS | Conforme | Conforme | hors périmètre |
| VI. Tests, sécurité | Conforme | Conforme | test Vitest pour chaque logique pure, e2e par parcours |

Aucune violation bloquante. Une dérogation, en fin de document.

## Vérifications dans le code

**CLS (C1), cause confirmée.** `.content > main` a `margin-top: -100vh` (`index.vue:401`) pour chevaucher le canvas sticky de `100vh`. Ce canvas est sous `<ClientOnly>` : absent du HTML serveur, il ajoute `100vh` de flux au montage. *Correction* : un conteneur `.gl-layer` rendu par le serveur dans `index.vue`, qui porte `sticky; top: 0; height: 100vh; z-index: 0` ; `<ClientOnly>` et le canvas (100 %) vont dedans. Le sticky doit être sur le conteneur : posé sur le canvas, il serait borné par ce parent de même hauteur.

**Effet de bord de cette correction.** Le titre du hero sera visible au premier affichage, puis `SectionBlock.vue` le passe à `opacity: 0` à l'hydratation avant de le révéler : un clignotement, masqué aujourd'hui par le hero hors écran. Un titre déjà visible au montage s'anime donc en translation seule.

**Cinquième forme : faisable, changement local.** À modifier ensemble :
- `useExperience.ts` : `STATES`, `targets`, `names`, `st`, attributs et branches de `statePos` (`p*3.0` en dur), `seg = gp * 3`, clés caméra (0 / 0,33 / 0,66 / 1) ;
- `storyline.ts` : table `STORY` et commentaires ; `test/storyline.spec.ts` : attentes en 1/3 et 2/3.
- `morph.ts` prend déjà `states` en paramètre. Coût : 8 attributs de sommet (16 garantis), environ 29 Ko, toujours un seul appel de dessin.

**Lissage : les valeurs du design system dépassent FR-002.** Délai à 95 % simulé (formule de Lenis 1.3.25, puis `1 - exp(-λ·dt)`), à 30 / 60 / 144 img/s :

| Lenis `lerp` | λ scène | 30 | 60 | 144 | FR-002 (< 450 ms) |
|---|---|---|---|---|---|
| 0,11 | 14 (design system) | 534 | 541 | 546 | **non** |
| 0,14 | 14 | 445 | 452 | 457 | non |
| **0,15** | **14** | 424 | 431 | 436 | **oui, retenu par défaut** |
| 0,14 | 20 | 407 | 413 | 418 | oui, variante |

**Réseau limité à la section IA : impossible avec la seule progression `p`.** La grille est un palier (`p = 0,75` de `s = 3,55` à `4,6`) : le moteur ne distingue pas Méthode d'IA. Il faut une méthode **ajoutée** au handle, sur le modèle de `setShift` : `setLinks(x: 0..1)`. L'existant ne change pas.

**Autres points qui conditionnent les phases**
- `uTime = now / 1000` n'est pas borné : au retour d'un onglet masqué, dérive et caméra sautent (US1-4). Il faut cumuler le `dt` borné, et passer à Lenis un temps cumulé de la même façon.
- Arrêter un saut Lenis : `scrollTo(scroll, { immediate: true })` sort sans rien faire si la cible égale `targetScroll`, ce qui est le cas pendant un saut programmé. Utiliser `stop()` puis `start()`. La molette et le toucher interrompent déjà.
- H5 confirmée à la lecture : pendant un saut, Lenis ignore le défilement natif et réécrit la position. Page suivante, Espace, Début et Fin doivent arrêter le saut.
- Réduire `geo.instanceCount` couperait le bas de la sphère et une tranche de la grille (indices ordonnés). Les paliers de qualité jouent donc sur la résolution de rendu.
- `setTheme` ne traite pas les liens ni les impulsions (blending additif) : illisibles en thème clair si le réseau revient.

## Architecture cible

```text
app/utils/motion.ts                        NOUVEAU : jetons, damp(), jumpDuration()
app/composables/useReducedMotion.ts        NOUVEAU : préférence réactive partagée
app/plugins/page-transition.client.ts      NOUVEAU : une seule transition de page
app/assets/css/main.css                    jetons CSS, transitions
app/composables/{useExperience,storyline,morph}.ts   temps, 5 formes, paliers, robustesse
app/pages/index.vue                        .gl-layer, Lenis, sauts, menu, footer
app/components/experience/{ExperienceCanvas,SectionBlock,CustomCursor,SiteFooter,GrainOverlay}.vue
app/components/home/{ProjectCards,MethodSection,AiOrchestra}.vue
test/{motion,storyline,morph}.spec.ts      e2e/{home,motion}.spec.ts      e2e/perf.mjs
```

`motion.ts` est la source des valeurs (FR-005) ; `main.css` en porte la copie CSS et un test Vitest vérifie l'égalité. Pas de dossier `app/motion/`, ni de boucle rAF unique imposée.

## Phases

Chaque phase laisse typecheck, Vitest, Playwright et build verts. Un test qui prouve un défaut est écrit rouge au début de la phase qui le corrige.

### Phase 0 : filet de tests et mesure (S)

- **Fichiers** : `e2e/perf.mjs`, `e2e/motion.spec.ts`.
- **Contenu** : script du protocole (3 passes, médiane, première page jetée ; LCP, CLS, INP de laboratoire, img/s, layouts et rappels rAF). Refaire l'état initial **avant** tout changement. Traces pour H1 (curseur) et H2 (`backdrop-filter`). Test : aucune erreur console aux cinq résolutions.
- **Risques** : mesures bruitées ; le script reste hors CI.
- **Validation** : écart entre passes ≤ 5 % en img/s ; H1 et H2 tranchées ; état initial complété dans `performance-budget.md`.

### Phase 1 (P0) : CLS et rendu serveur (S)

- **Fichiers** : `index.vue`, `ExperienceCanvas.vue`, `SectionBlock.vue`, `MethodSection.vue`, `SiteFooter.vue`.
- **Contenu** : `.gl-layer` ; titre déjà visible animé sans opacité ; sans JS (`@media (scripting: none)`), étapes de Méthode visibles et footer dans le flux.
- **Risques** : révélation du footer et ordre des calques (canvas z 0, sections z 10) ; pause hors écran ; HUD `?debug` pris dans le calque du conteneur.
- **Validation** : CLS < 0,1 aux cinq résolutions ; sans JS, titre du hero dans l'écran et étapes de Méthode lisibles ; e2e footer existants verts.

### Phase 2 (P0) : indépendance à la cadence, lissages, défilement (M)

- **Fichiers** : `motion.ts`, `useExperience.ts`, `index.vue`, `CustomCursor.vue`, `test/motion.spec.ts`, `e2e/motion.spec.ts`.
- **Contenu** :
  - moteur : `damp()` pour progression, climat, pointeur et décalage ; rotation en rad/s ; caméra sans second lissage ; temps cumulé borné ;
  - Lenis `lerp 0.15` ; hauteur de page mise en cache dans `measure()` ;
  - sauts : `jumpDuration()` commun au clic et au clavier, cible en attente pour cumuler les appuis, arrêt sur touche native ;
  - retour d'article : progression initiale prise à la première image, et recalée sans lissage si la position est restaurée dans la première 1,5 s ;
  - curseur en temps, boucle arrêtée au repos.
- **Risques** : ressenti plus nerveux (à régler à l'écran) ; la restauration de Nuxt arrive après la transition, la fenêtre de 1,5 s est donc à vérifier ; aimantation du curseur sur une carte en mouvement quand la boucle dort.
- **Validation** : SC-001 en Vitest (état identique à ±10 % entre 30 et 144 img/s) ; 95 % en < 450 ms ; deux appuis rapides = deux sections ; molette et Page suivante interrompent un saut ; 0 layout par image et ≤ 2 boucles rAF au repos.

### Phase 3 (P1) : jetons et chorégraphie (L)

- **Fichiers** : `motion.ts`, `main.css`, `useExperience.ts`, `storyline.ts`, `morph.ts`, `index.vue`, `ExperienceCanvas.vue`, `SectionBlock.vue`, `MethodSection.vue`, tests `storyline` et `morph`.
- **Contenu, dans cet ordre** :
  1. jetons partagés et test d'égalité JS/CSS ;
  2. forme C (générateur pur dans `morph.ts`), table `STORY` cible, cinq clés caméra. Le design system ne donne pas C ni G : hypothèses C `(0, 2, 32)`, G `(0, 2, 28)` (actuelle) ;
  3. textes révélés par lignes, seuil calé sur la forme posée, recoupe au redimensionnement ;
  4. extinction au pied et atténuation mobile par l'opacité CSS de `.gl-layer`, sans toucher au moteur ;
  5. réseau neuronal (A-1), en dernier et séparable : `setLinks`, thème clair, ordinateur seulement.
- **Risques** : lisibilité du titre de Projets ; texte absent trop longtemps si le seuil est tardif ; double révélation après recoupe ; coût du réseau.
- **Validation** : table monotone, formes pures aux paliers ; même composition par le haut et par le bas (captures) ; aucune particule de C dans la zone du titre à 1440×900 ; réseau conservé seulement si SC-002 tient à 1440×900 et 1920×1080 (médiane de 3 passes), avec mesure avant/après consignée, sinon `NEURAL` reste `false`.

### Phase 4 (P1) : interface (M)

- **Fichiers** : `ProjectCards.vue`, `AiOrchestra.vue`, `MethodSection.vue`, `CustomCursor.vue`, `SiteFooter.vue`, `GrainOverlay.vue`, `index.vue`, `main.css`, `page-transition.client.ts`, `useExperience.ts` (thème).
- **Contenu** : cartes (4°, 1,035, amortissement critique, focus identique au survol) ; menu mobile `inert` fermé, focus piégé et défilement bloqué ouvert ; boucles de Méthode et du wordmark apaisées ; lecture automatique IA suspendue au survol et au focus ; thème en 0,4 s ; `pageTransition` neutralisée quand la View Transition est disponible.
- **Risques** : `inert` ne doit pas couvrir le bouton du menu ; Lenis à arrêter et relancer avec le menu ; le blending du thème ne s'interpole pas (bascule à mi-fondu) ; `page:finish` doit toujours se déclencher sans `pageTransition`.
- **Validation** : inventaire des animations conforme au design system ; e2e menu au clavier (fermé : 0 lien atteint ; ouvert : focus contenu, Échap) ; au repos 5 s, au plus deux mouvements ; une seule transition par navigation.

### Phase 5 (P2) : robustesse et mouvement réduit (M)

- **Fichiers** : `useReducedMotion.ts`, `useExperience.ts`, `ExperienceCanvas.vue`, `index.vue`, composants lisant la préférence, `HANDOFF.md`, `README.md`, commentaires périmés (C13, C18).
- **Contenu** :
  - mouvement réduit : ni dérive, ni rotation, ni parallaxe, ni lissage ; changement à chaud en remontant `ExperienceCanvas` par `:key` (API intacte) et en créant ou détruisant Lenis ;
  - WebGL absent : test sur un canvas jetable avant création ; contexte perdu puis restauré ;
  - `dispose()` avec `forceContextLoss()` ; taille lue sur le canvas et densité relue au redimensionnement (H3, H4) ;
  - paliers de qualité : résolution ×1, ×0,75, ×0,5, réseau coupé au deuxième, seuils et hystérésis actuels.
- **Risques** : oscillation des paliers ; `forceContextLoss()` déclenche `webglcontextlost`, écouteur à retirer avant ; flash au remontage.
- **Validation** : e2e WebGL désactivé (page complète, 0 erreur) ; bascule de la préférence sans rechargement ; dix allers-retours accueil/article sans hausse d'écouteurs, de boucles ni de contextes ; sous cadence bridée, le palier descend puis remonte et la taille du tampon change.
- **Découpage du moteur : non prévu.** Seule exception : si le réseau est conservé, extraire le système neuronal (environ 250 lignes) dans un module voisin, à comportement identique.

### Clôture (S)

`perf.mjs` avant/après dans `performance-budget.md` ; JS de l'accueil ≤ +5 % gzip ; contrastes WCAG des textes atténués (H7). À la main : vrai téléphone et écran 120 Hz (H6).

## Dépendances et arrêt

0 → 1 → 2 → 3 → 4 → 5. La phase 4 dépend des jetons (3.1), pas de la chorégraphie. Les phases 0 à 2 sont livrables seules.

## Incohérences relevées dans les documents

I1 à I8 corrigées ou prises en compte dans la spec, le design system, l'audit et les tâches (2026-12-23). D1 approuvée (constitution 2.0.0).

| # | Où | Constat | Traitement dans ce plan |
|---|---|---|---|
| I1 | `motion-design-system.md:25-26` / FR-002 | « ~430 ms » est faux : 541 ms à 60 img/s | `lerp 0.15` |
| I2 | même fichier, lignes IA et Stack | liens jusqu'à `s` 4,8, tore dès 4,6, mais « liens éteints avant le tore » | extinction finie à 4,6 |
| I3 | même fichier, ligne Méthode ; `index.vue:217` | le menu atterrit à `s` ≈ 3,48, forme finie à 3,55 : grille à 96 % | fin de rampe à 3,48 |
| I4 | même fichier, ligne Contact | « dérive ralentie de moitié » demande un signal que le moteur n'a pas | opacité seule |
| I5 | même fichier, ligne Méthode | « même progression que la scène » : les étapes suivent le défilement, la scène a ~0,2 s d'amortissement | même source, écart accepté |
| I6 | `spec.md` | US3 est P2, l'interface est ici en P1 (ordre demandé) | à aligner |
| I7 | `spec.md` A-1 / SC-002 | l'état initial est déjà sous 58 img/s à 1440×900 (56,5) | réseau jugé après phases 1 et 2 |
| I8 | `research.md` C1 | sans JS, Méthode et footer sont aussi touchés | ajoutés en phase 1 |

## Suivi de complexité

| Dérogation | Pourquoi | Alternative plus simple écartée |
|---|---|---|
| D1. Principe IV, « bloom coupé puis neurones » : remplacé par des paliers de résolution | bloom et réseau sont éteints, la règle n'a plus d'effet (C14) et FR-012 exige un effet réel | rallumer le bloom pour pouvoir le couper double le rendu ; amendement approuvé (2.0.0) |
