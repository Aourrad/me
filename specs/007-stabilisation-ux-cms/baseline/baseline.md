# État initial (2026-12-29, `HEAD` a89a5a7)

Mesuré sur une copie de `HEAD` en conteneurs jetables (`node:24.22.0-trixie-slim`, image `epure-api`), sans GPU.
La pile de développement n'a pas été touchée.

| Commande | Résultat |
|---|---|
| `npm run typecheck` | OK |
| `npm test` | OK, 136 tests |
| `npm run build` | OK, 2,56 Mo côté serveur (668 ko gzip) |
| `npm run test:e2e` | **128 / 129** |
| `php artisan test` | OK, 93 tests |

## Échec connu
`e2e/motion.spec.ts:130` « un saut court arrive sans traîner » : instable. Il a échoué dans la suite complète
(écart de 8 px après 1,5 s) puis 1 fois sur 5 relancé seul (28 px). Non vérifié sur une machine avec GPU ni en CI.

## Observé au passage
- Hero : « L'essentiel en 30 secondes » n'a pas le style des liens voisins (casse et taille). Cause probable :
  `.link-2` est un style `scoped` de `pages/index.vue`, qui n'atteint pas le bouton de `QuickView.vue`.
- Le test « Fin de page » est passé à cette exécution.

## Captures
28 images : 1440×900 et 390×844, thèmes clair et sombre, 7 positions (`hero` à `contact`).

## Non mesuré
LCP, CLS hors des tests e2e, INP, images par seconde.
