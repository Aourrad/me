# Motion design system et chorégraphie

Source de l'analyse : [docs/designs/motion-experience-v2.md](../../docs/designs/motion-experience-v2.md).
Toutes les valeurs sont des **hypothèses** à régler à l'écran.

## Principes

1. Le visiteur pilote : la scène est une fonction de la position de scroll, donc réversible.
2. Un seul mouvement principal à la fois ; l'ambiance reste sous le seuil d'attention.
3. Ordre dans chaque section : la forme se transforme → se stabilise → le texte se pose.
4. Rien ne rebondit.

## Jetons

| Famille | Valeurs |
|---|---|
| Durées (s) | instant 0,12 · fast 0,2 · normal 0,4 · slow 0,65 · cinematic 1,2 |
| Courbes | out `cubic-bezier(.16,1,.3,1)` · in `cubic-bezier(.4,0,1,1)` · inOut `easeInOutCubic` |
| Amortissement λ (s⁻¹) | scene 14 · camera 0 (suit la scène) · climate 4 · pointer 6 · cursorDot 22 · cursorRing 12 · shift 5 |
| Décalages (s) | lignes 0,065 · cartes 0,075 · sections 0,12 |
| Amplitudes | texte 16 px · tilt 4° · zoom 1,035 · parallaxe pointeur 1,2 unité (2 aujourd'hui) · épaule 0,08 (0,18) · roll 0 (0,01 rad) |
| Ambiance | rotation 0,036 rad/s · grain figé, 2 % plus discret |
| Saut | `clamp(0.38 + sqrt(distance / vh) * 0.32, 0.38, 1.65)` s |

Molette : Lenis `lerp 0.15` (0,11 de la mission : 541 ms, hors FR-002), `wheelMultiplier 0.9`, `syncTouch false`. Avec λ scene 14, la chaîne
atteint 95 % en ~431 ms à 60 img/s (simulation, plan.md), sous le budget de FR-002.

Seuils de texte (`s`) : À propos 0,85 · Projets 1,9 · Méthode suit ses étapes · IA 3,8 · Stack 4,9. La valeur de
`s` vient d'une source partagée (`scrollScenes.ts`), sans écouteur par composant. La sortie des titres se joue par le
haut comme par le bas.

Mobile (sans épinglage de Méthode) : table `STORY` propre, grille formée à l'entrée de la section (`s` = 3).

Un appareil dont la cadence ne monte pas après un palier retrouve le palier précédent.

## Profondeur (parallaxe)

| Plan | Élément | Réponse au pointeur | Au scroll |
|---|---|---|---|
| 1 | fond CSS, grain figé | aucune | fixe |
| 2 | étoiles | 0,2× | dérive lente |
| 3 | particules | 1× (amorti λ 6) | morph |
| 4 | contenu | aimants CTA et nav seulement | défile |
| 5 | navigation, barre, rail | aucune | fixe |

## Timeline par section

`s` = espace des sections de `storyline.ts` (i = haut de la section i au haut de l'écran).
Formes : N nébuleuse, S sphère, C constellations, G grille, T tore.
Le comportement inverse est toujours le trajet inverse de la même plage ; les reveals de texte
rejouent en sortie par le bas comme par le haut.

| Section | Scène : plage `s` | Courbe | Amplitude scène / caméra | Texte : déclencheur, durée | Dépendances | Mobile | Reduced motion |
|---|---|---|---|---|---|---|---|
| Profil | N posée 0 → 0,3 | — | dérive 0,12 ; caméra face, z 34 | au montage, 0,7 s, lignes +16 px | polices chargées | forme centrée, opacité réduite derrière le texte | scène fixe, texte posé |
| À propos | N→S 0,3 → 0,9 ; repos 0,9 → 1,5 | smoothstep | caméra (0,0,34)→(13,4,26) ; shift −0,18 | à `s` ≥ 0,85, 0,7 s | scène avant texte | shift 0 | morph suit le scroll sans lissage, caméra fixe |
| Projets | S→C 1,5 → 1,95 ; repos 1,95 → 2,6 | smoothstep | amas écartés du titre ; caméra recentrée | cartes en cascade 75 ms, 0,65 s | **nouvelle forme C** | amas derrière les cartes, atténués | idem ; cartes sans décalage |
| Méthode | C→G 3,0 → 3,48 (atterrissage du menu) ; repos ensuite | smoothstep, calé sur les 3 étapes | grille derrière le blueprint ; shift −0,22 | étapes pilotées par la **même** progression que la scène | épinglage (≥ 861 px) | pas d'épinglage : étapes en flux, G à l'entrée | étapes affichées, G sans lissage |
| IA | G + liens et impulsions 3,8 → 4,6, éteints à 4,6 | opacité, courbe out | liens 0 → 0,32 ; impulsions ≤ 48 | titre puis schéma, 0,65 s | `NEURAL` limité à cette plage, à mesurer | désactivé (grille seule) | liens statiques, sans impulsion ni autoplay |
| Stack | G→T 4,6 → 5,0 ; repos | smoothstep | caméra (9,6,22), dolly 2,2 | panneau puis lignes, 0,65 s | liens éteints avant le tore | tore plus petit | T fixe |
| Contact / pied | opacité 1 → 0,25 sur la révélation | linéaire au scroll | scène inchangée | wordmark : entrée une fois, puis immobile | progression du footer | idem | opacité finale directe |

Table `STORY` cible (progression 0→1, 5 formes, pas 1/4) :
`[0,0] [0.3,0] [0.9,.25] [1.5,.25] [1.95,.5] [3,.5] [3.48,.75] [4.6,.75] [5,1]`.

## Interface

| Élément | Règle |
|---|---|
| Titres | lignes ou groupes de mots, 16 px, 65 ms, 0,7 s ; recoupe au resize ; plus de lift au survol |
| Cartes | tilt 4°, zoom 1,035, reflet Atropos discret, retour 0,65 s ; lancer amorti critique ; `:focus-visible` identique au survol |
| Curseur | amortissements en temps ; boucle arrêtée au repos ; coordonnées seulement au survol d'une cible |
| Menu mobile | 0,4 s out ; `inert` fermé ; focus piégé et scroll bloqué ouvert ; Échap |
| Thème | couleurs CSS et scène en 0,4 s, sans recréer le moteur |
| Pages | View Transition 0,4 s ; `pageTransition` CSS seulement en repli |
| IA | autoplay suspendu au survol, au focus, et après tout choix |
