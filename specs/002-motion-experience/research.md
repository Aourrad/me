# Audit de l'existant

## Cartographie

| Mécanisme | Où | Cadence | Nettoyage |
|---|---|---|---|
| Boucle moteur | `useExperience.ts` `loop` | permanente | `dispose()` |
| Boucle Lenis (`lerp: 0.08`) | `pages/index.vue` `onMounted` | permanente | oui |
| Boucle curseur (+ `elementFromPoint`) | `CustomCursor.vue` | permanente | oui |
| Ressort des cartes | `ProjectCards.vue` | à la demande | oui |
| Scènes au scroll | `scrollScenes.ts` (utilisé par Méthode) | à la demande | oui |
| Tilt | Atropos, `ProjectCards.vue` | interne | `destroy` |
| Autoplay 4 s | `AiOrchestra.vue` | `setInterval` | oui |
| Scroll | Lenis `on('scroll')` ou `scroll` natif ; `articles/[slug].vue` | événement | oui |
| Pointeur | `ExperienceCanvas`, curseur, aimants (`index.vue`), blueprint | événement | oui |
| Observateurs | scroll-spy, reveals, footer (`ResizeObserver`), canvas | — | oui |
| WAAPI | titres (`SectionBlock.vue`, SplitType) | à l'entrée/sortie | observer seul |
| CSS en boucle | grain 7 s ; scan/pulse/blink (Méthode) ; `orcPulse` ; wordmark footer (`ltrFloat`, `wordGlow`) ; anneau du curseur (JS) | permanente | — |
| Pages | `pageTransition` out-in **et** `experimental.viewTransition` | navigation | — |

Lectures/écritures DOM par image : `runScrollScenes` groupe ses lectures ; `onProgress` lit
`scrollHeight` à chaque événement Lenis ; les aimants alternent `getBoundingClientRect` et écriture
de style dans la même boucle ; le curseur lit (`elementFromPoint`, rect) puis écrit et met à jour
des refs Vue une image sur deux.

GPU : 1 maillage instancié (1400 / 1800 / 2400 particules), 300/600 étoiles. **Réseau neuronal et
bloom désactivés** (`NEURAL = false`, `BLOOM_DEFAULT = false`). CPU : morph dans le shader ;
`morph.ts` n'est le miroir CPU que des nœuds neuronaux.

`prefers-reduced-motion` : lu une fois au montage dans chaque composant.

## Problèmes confirmés

| # | Constat | Preuve | Effet |
|---|---|---|---|
| C1 | CLS 0,56–1,0 ; sans JS, le hero est hors écran (y = −561 px à 1440×900). `main` a `margin-top: -100vh` alors que le canvas, `<ClientOnly>`, n'existe pas au SSR | mesure ; `index.vue` `.content > main`, `ExperienceCanvas` | saut au chargement ; sans JS, hero, étapes de Méthode et footer invisibles |
| C2 | Amortissements par image : progression 0,09, caméra 0,08, climat 0,05, rotation +0,0006 | `useExperience.ts:498,536,544-546` | 95 % atteint en 1,06 s à 30 img/s, 0,53 s à 60, 0,26 s à 120 (progression) ; rotation 2× plus rapide à 120 Hz |
| C3 | Trois lissages en série : Lenis → `gp` → caméra (Lenis, lui, est indépendant de la cadence) | `index.vue:108`, `useExperience.ts:498,536` | latence, résistance à l'inversion |
| C4 | Parallaxe pointeur appliquée sans amortissement | `useExperience.ts:539` | le nuage saute quand le pointeur entre |
| C5 | Curseur : facteurs 0,35 / 0,16 / 1,6° par image | `CustomCursor.vue` | même défaut que C2 |
| C6 | Durées fixes 1,5 s (clic) et 1,2 s (clavier) | `index.vue:237,250` | lent sur les petits trajets |
| C7 | « Suivant » part de la section active du scroll-spy : deux appuis rapides ne cumulent pas | `index.vue:189-191` | navigation au clavier hésitante |
| C8 | Reduced motion : dérive, rotation, parallaxe pointeur et lissages restent actifs | `useExperience.ts` (seuls épaule, roll, poussée coupés) | non-conforme FR-010 |
| C9 | Aucune protection si WebGL échoue, pas de `webglcontextlost` | `useExperience.ts:68`, `ExperienceCanvas.vue` | erreur au montage, canvas figé |
| C10 | Menu mobile fermé : masqué par opacité seulement, liens focalisables ; ouvert : ni piège de focus ni blocage du scroll | `index.vue:308-313,509-516` | accessibilité |
| C11 | Titres coupés en lignes une seule fois | `SectionBlock.vue:36` | coupures fausses après rotation / resize |
| C12 | Deux transitions de page configurées ; Nuxt 4 ne désactive pas `pageTransition` quand la View Transition démarre | `nuxt.config.ts`, plugin `view-transitions.client` | cumul fondu + glissement (rendu à observer) |
| C13 | Le canvas vit dans la page : détruit et recréé à chaque retour, `gp` repart de 0 | `index.vue:267`, `useExperience.ts:514` | les formes se rejouent au retour d'article ; le commentaire de `useScrollProgress.ts` est faux |
| C14 | La dégradation FPS n'a plus d'effet (rien à couper) | `applyQuality` avec les deux drapeaux à `false` | constitution IV non tenue |
| C15 | La sphère passe derrière le titre et le chapô de Projets ; le blueprint la masque en Méthode | `baseline/1440x900-projets.jpg`, `-methode.jpg` | lisibilité, composition |
| C16 | Au repos : 6 rappels rAF et 2 layouts par image | `performance-budget.md` | travail inutile |
| C17 | Narration : 4 formes seulement ; Projets garde la sphère, IA et Stack sont identiques (tore) | `storyline.ts` | l'objectif « une forme par section » n'est pas atteint |
| C18 | Docs périmées : 5000 particules, neurones actifs (HANDOFF) ; reveal « caractère par caractère » (commentaire) | `HANDOFF.md`, `SectionBlock.vue` | pièges pour la suite |

## Chorégraphie (grille de `docs/designs/motion-experience-v2.md`)

| Critère | Constat |
|---|---|
| Anticipation | aucune : le texte se révèle à 35 % de visibilité, indépendamment de la forme |
| Accélération / décélération | correctes en CSS (`.16,1,.3,1`) ; la scène cumule smoothstep + 2 lissages |
| Inertie | traînée longue à 30 img/s, quasi nulle à 144 |
| Continuité spatiale | bonne (morph par particule) ; rompue au retour d'article (C13) |
| Continuité temporelle | la table `STORY` enchaîne des rampes linéaires et des paliers ; l'easing du morph masque les nœuds |
| Synchronisation | 3 horloges indépendantes ; étapes Méthode (scroll brut) en avance sur la forme (lissée) |
| Hiérarchie | au repos, grain + dérive + rotation + épaule + roll + scan + curseur bougent ensemble |
| Rythme / repos | paliers suffisants au Profil et à À propos ; aucun repos visuel en Méthode (boucles) |

Mouvements concurrents à apaiser : roll + épaule de caméra, lift des titres au survol (−5 px),
autoplay IA pendant la lecture, flottement permanent du wordmark, coordonnées du curseur.

## Hypothèses à vérifier

- H1 Les 120 layouts/s au repos viennent du curseur (à isoler par trace).
- H2 La saccade au scroll sur petites fenêtres (36–53 img/s) vient du `backdrop-filter` ou du
  nombre de pixels transparents ; aucune trace prise.
- H3 Barre d'adresse mobile : `setSize(innerWidth, innerHeight)` face à un canvas en `100vh` peut
  étirer la scène.
- H4 `devicePixelRatio` non relu au changement d'écran (effet visible à confirmer).
- H5 Clavier natif (Page suivante, Espace) pendant un `scrollTo` Lenis : conflit possible.
- H6 Comportement réel à 120 Hz et sur un vrai téléphone.
- H7 Contrastes WCAG des textes atténués dans les deux thèmes : non mesurés.

## Décisions techniques

- **Amortissement** : `1 - exp(-λ·dt)`, `dt` borné à 50 ms. Alternative (ressort) écartée pour la
  scène : risque de dépassement, contraire à « pas de rebond ».
- **Horloge** : pas de boucle unique imposée. Lenis est le seul lissage d'entrée ; le moteur
  applique un amortissement léger ; la caméra suit la progression sans second lissage.
- **Dépendances** : aucune nouvelle (ni GSAP ni lib de ressort). `lenis.lerp` fait déjà
  l'amortissement indépendant de la cadence.
- **Conventions** : la structure `app/motion/` proposée se réduit à un module `app/utils/motion.ts`
  (constantes + damping + durée de saut) et des variables CSS dans `main.css`.
