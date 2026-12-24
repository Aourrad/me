# Plan d'implémentation : Identité professionnelle

**Branche** : `003-professional-identity` | **Date** : 2026-12-24 | **Spec** : [spec.md](spec.md)

## Résumé

Remplacer les textes (profil, six sections, colophon), ajouter `/parcours`, et rendre non cliquables les cartes sans destination. Contrat CMS, scène 3D et chorégraphie inchangés. Les nouveaux textes cassent la mise en page de Méthode : trois petits correctifs CSS sont nécessaires.

## Contexte technique

- **Stack** : TypeScript 5.6, Nuxt 4, Vue 3.5 ; Laravel + Filament. Aucune dépendance ajoutée.
- **Stockage** : aucun changement de schéma.
- **Tests** : Vitest, Playwright Chromium, PHPUnit (Docker ou CI : pas de PHP sur le poste).
- **Contraintes** : police non réduite ; `storyline.ts`, `motion.ts`, `useExperience.ts`, réglage Lenis, `homeContent.ts` et `HomeContentRules.php` intouchés.

## Contrôle constitution

| Principe | Avant | Après conception |
|---|---|---|
| I. SSR, contenu dans le DOM | Conforme | Conforme : `/parcours` rendu serveur, SEO propre |
| II. Moteur isolé | Conforme | Conforme : non touché |
| III. Accessibilité | Conforme | Conforme : liste ordonnée, aucun arrêt clavier sans action sur les cartes |
| IV. Performance | Conforme | Conforme : aucun écouteur ni boucle ajoutés |
| V. Contenu piloté par le CMS | Conforme | **Dérogation** pour `/parcours`, voir plus bas |
| VI. Tests, sécurité | Conforme | Conforme : Vitest pour `isCardLink`, e2e par parcours ; ni téléphone, ni adresse, ni PDF |

## Incohérences avec l'existant

| # | Constat | Traitement |
|---|---|---|
| 1 | Titre et description SEO dérivés de `role` et `tagline` | champs SEO séparés (R1) |
| 2 | `og-image.png` affiche « Architecte logiciel » et « PARIS » ; non prévu par le design | régénérée par le script du dépôt (R3) |
| 3 | Le titre long de Méthode écrase le schéma animé et déborde en mobile | correctif CSS de grille et d'écran bas (R6) |
| 4 | Descriptions Stack coupées en mobile, déjà avant ce lot, aggravées | correctif CSS mobile (R6) |
| 5 | `ProjectCards` rend toujours un lien ; `CustomCursor` affiche « ouvrir » par défaut | lecture seule dans les deux composants (R4) |
| 6 | 002 FR-007 (« réaction identique au clavier ») | ne vaut plus que pour les cartes liens |
| 7 | `motion.spec.ts` attend une carte focusable ; `home.spec.ts` clique `.cta` pour le contact | tests adaptés (étapes 2 et 3) |
| 8 | Le design dit « lien GitHub existant » près de l'action principale ; il est dans le footer | conservé dans le footer |
| 9 | `ia.hub.k` absent du design | `IA.00 · QUESTION` proposé |
| 10 | Coordonnées de Paris en dur dans le footer | conservées (D3) |
| 11 | Le seeder n'écrase pas une base remplie : anciens textes jusqu'à la saisie | guide Filament |
| 12 | `CLAUDE.md` donne encore `BlockRenderer` comme priorité, barrée dans le README | signalé, non modifié |

## Fichiers touchés

```text
app/utils/profile.ts                       valeurs, champs SEO
app/utils/cardLink.ts                      NOUVEAU : isCardLink()
app/pages/index.vue                        SEO, JSON-LD, actions du hero, lien parcours
app/pages/parcours.vue                     NOUVEAU
app/components/home/ProjectCards.vue       lien ou lecture seule
app/components/experience/CustomCursor.vue cible limitée aux cartes liens
app/components/home/MethodSection.vue      CSS seulement
app/components/home/StackList.vue          CSS seulement
shared/home-content.json                   et sa copie backend/database/data/
scripts/og-image.html, public/og-image.png
test/cardLink.spec.ts                      NOUVEAU
e2e/home.spec.ts, e2e/motion.spec.ts
README.md                                  /parcours, règle des liens de cartes
```

Documentation : [research.md](research.md), [data-model.md](data-model.md), [contracts/ui.md](contracts/ui.md), [quickstart.md](quickstart.md), [guide-filament.md](guide-filament.md).

## Étapes

Chaque étape laisse les vérifications vertes ; test rouge d'abord pour tout comportement.

0. **État initial** : vérifications et captures « avant » ([quickstart.md](quickstart.md)).
1. **Mise en page** : correctifs CSS de Méthode et Stack, avant les textes. Test e2e : aucun débordement horizontal, schéma de Méthode visible.
2. **Cartes** : `isCardLink`, `ProjectCards`, `CustomCursor`. Le test clavier existant injecte un `href` valide ; un nouveau test couvre la lecture seule. La cascade de trois cartes reste vérifiée.
3. **Textes et identité** : profil, SEO, JSON-LD, les deux JSON, hero (D1), image de partage. Le test « Me contacter » vise le lien par son nom.
4. **Parcours** : page, lien depuis À propos, tests accès direct, clavier et retour.
5. **Clôture** : README, captures « après », guide essayé sur une base locale remplie.

Les étapes 2 et 4 sont indépendantes ; 3 dépend de 1 et 2.

## Risques

- **Écran très bas et étroit** (900×700) : le surtitre de Méthode reste en partie sous le voile du menu.
- **Liens de cartes** : fichiers de `public/` et chemins servis par Laravel passent en lecture seule (R4).
- **Test de carte lien** : il passe par l'état interne de Nuxt (`_asyncData`) ; fragile à une mise à jour majeure.
- **Décisions D1 à D4** de la spec : à confirmer avant l'implémentation. D1 modifie le test du contact, D2 une carte, D3 et D4 un seul texte.

## Suivi des dérogations

| Dérogation | Raison | Alternative écartée |
|---|---|---|
| V : contenu de `/parcours` dans le code | page stable, une seule instance ; le lot interdit de changer le contrat | page à blocs du CMS : nouveau contenu à semer et à saisir, liste chronologique sans bloc dédié |
