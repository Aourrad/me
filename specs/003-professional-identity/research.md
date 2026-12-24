# Recherche : Identité professionnelle

Mesures faites le 2026-12-24 sur deux copies compilées hors dépôt (textes actuels, textes du design), Chromium, 7 tailles d'écran de 360×640 à 1440×900.

## R1. Titre et description SEO
- **Décision** : ajouter `seoTitle` et `seoDescription` à `profile.ts` ; `index.vue` les utilise pour `title`, `description`, `ogTitle` et `ogDescription`.
- **Raison** : aujourd'hui le titre est `name — role` et la description `role. tagline`, différents des textes du design. Hero et footer gardent `role. tagline`.
- **Écarté** : SEO dans le CMS (change le contrat).

## R2. Localisation
- **Décision** : `location: 'Île-de-France'`, et `addressRegion` au lieu de `addressLocality` dans le JSON-LD. LinkedIn rejoint `sameAs` et le footer dès que le champ est rempli.

## R3. Image de partage
- **Décision** : corriger rôle et localisation dans `scripts/og-image.html`, puis lancer `scripts/og-image.mjs` (commande en tête du fichier).
- **Raison** : le générateur **existe dans le dépôt** (commit 39b53d9) ; un HTML temporaire est inutile. Il charge Google Fonts : réseau requis.

## R4. Cartes en lecture seule
- **Décision** : une fonction pure `isCardLink(href, exists)` dans `app/utils/` ; règles dans [contracts/ui.md](contracts/ui.md). `ProjectCards` rend `<a>` ou `<div>`, `exists` venant de `useRouter().resolve(path).matched.length > 0`.
- **Curseur** : retirer `data-cursor` ne suffit pas. `CustomCursor.vue` affiche « ouvrir » par défaut sur toute `.card` ou `.atropos`. Sa cible devient `a.card` et `.atropos:has(a.card)`, ce qui retire aussi l'aimantation.
- **Styles** : zoom, bordure et flèche au survol réservés à `a.card`. Inclinaison, saisie/lancer et entrée en cascade restent sur `.atropos`.
- **Limites** : un fichier de `public/`, `/admin` ou `/storage/…` n'est pas connu du routeur, donc lecture seule (utiliser une URL `https://`) ; `/articles/slug-inconnu` correspond à une route, donc reste actif.
- **Écarté** : `href` facultatif (change le contrat) ; liste de routes en dur (à maintenir).

## R5. Lien et page `/parcours`
- **Décision** : `NuxtLink` dans le slot de la section `about` (`index.vue`), style `.link-2` existant, sans `data-enter`. Page `app/pages/parcours.vue`, données dans le fichier, barre et retour repris de `articles/index.vue`, sans Lenis ni WebGL.
- **Retour** : le test existant « retour depuis un article » couvre déjà démontage, position restaurée et transition ; le dupliquer pour `/parcours`. « ← ÉPURE » mène en haut de l'accueil ; seul le retour du navigateur restaure la position.
- **Écarté** : page à blocs du CMS (hors périmètre, seed et saisie en plus).

## R6. Textes plus longs : mesures

| Zone | Constat avec les nouveaux textes | Correctif essayé et résultat |
|---|---|---|
| Méthode, toutes tailles | `.plan-title` (`width: max-content`) élargit sa colonne `1fr` : **schéma animé écrasé (invisible à 1280×720)**, débordement horizontal de 328 px à 360, 300 px à 390, 5 px à 1024 | colonnes `minmax(0, 1fr)` : 0 débordement, schéma intact |
| Méthode épinglée, écran bas | une fois corrigé, surtitre à 52 px du haut à 1280×720, sous le voile du menu (160 px aujourd'hui) | largeur des textes 52ch, marge et écart `--f4`, limités aux écrans bas : 113 px. À 900×700 il reste à 62 px |
| Stack, mobile | descriptions coupées au bord du panneau : 26 px à 360 (déjà 13 px aujourd'hui) | description posée dans la bande basse déjà réservée : plus de coupe |
| IA | tient dans un écran, aucun nœud ne se touche | aucun |
| Hero, À propos | tiennent dans un écran à toutes les tailles | aucun |
| Projets, footer | plus hauts en mobile (+260 px et +40 px à 360) ; défilement normal, footer déjà géré (`.flow`) | aucun |

Police inchangée ; `storyline.ts`, `motion.ts`, `useExperience.ts` et Lenis intouchés.

## R7. Contenu
- **Bornes** : le contenu complet du design passe `isHomeContent`. Plus proches de leur limite : `stack.items.k` (19/24), `about.lead` (268/400).
- **Étiquettes IA** : `IA.01` à `IA.05` du design ; centre `IA.00 · QUESTION` (**proposé**, absent du design). `AiOrchestra` place les nœuds par index, pas par `k`.
- **PEO** : « J'explore aussi… » le distingue déjà par le texte ; aucun style ajouté.
- **Ponctuation** : espace insécable avant « ? » ; sans elle, un « ? » passe seul à la ligne (vu à 1280×720). La comparaison au design ignore ce type d'espace.
- **Destinations** : `href` reste `#projets`.

## R8. Base déjà remplie
- **Décision** : saisie manuelle guidée ([guide-filament.md](guide-filament.md)). `HomeContentSeeder` ne touche pas une base remplie : aucun changement backend hors copie du JSON.
