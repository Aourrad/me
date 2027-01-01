# Résultats des tests

Poste de développement sans GPU, partagé avec d'autres projets : les tests de défilement chronométrés échouent par intermittence sous charge, y compris sur `main`.

| Version | Typecheck | Vitest | PHPUnit | Playwright |
|---|---|---|---|---|
| Référence `main` 59de632 | ok | 180/180 | 194 | 190/194 ; les 4 échecs passent isolément |
| 014 | ok | 180/180 | 209 | 193/200 ; les 7 échecs (défilement) passent isolément |
| 015 | ok | 182/182 | non concerné | 208/224 ; les 8 échecs et les 8 tests non lancés passent ensuite (16/16) |
| 016 | ok | 182/182 | non concerné | 231/232 ; `motion:130`, chronométré, passe isolément et échoue aussi sur `main` sous charge |
| 017 | ok | 183/183 | 210/212 puis les deux classes corrigées passent ; suite complète à rejouer | 228/233 ; les 5 échecs (défilement, machine chargée) passent isolément |
| 018 | ok | 184/184 | **non exécuté** : Docker indisponible depuis le redémarrage du poste | 232/233 ; `motion:130` passe ensuite 3/3 au calme |

014, mesure locale : accueil avec API bloquée 1,53 s (3,06 s relevées par l'audit), un appel par ressource.
Non vérifié en 014 : service Turnstile réel, e-mail réel.

## Mesures de laboratoire, `main` → 016
Accueil, 390×844, médiane de 3 passes entrelacées, sans carte graphique. « Lent » : 1,6 Mbit/s, 150 ms de latence, processeur 4 fois plus lent. Ce ne sont pas des données de terrain.

| Réseau, cache, thème | LCP avant (ms) | LCP après (ms) | CLS avant → après | Première image de la scène (ms) |
|---|---|---|---|---|
| normal, froid, sombre | 396 | 376 | 0 → 0 | 823 |
| normal, froid, clair | 220 | 252 | 0 → 0 | 542 |
| normal, chaud, sombre | 376 | 204 | 0 → 0 | 486 |
| normal, chaud, clair | 288 | 336 | 0 → 0 | 674 |
| lent, froid, sombre | 1612 | 1532 | 0 → 0 | 5860 |
| lent, froid, clair | 1732 | 1444 | 0 → 0 | 6019 |
| lent, chaud, sombre | 552 | 728 | 0 → 0 | 3080 |
| lent, chaud, clair | 676 | 688 | 0 → 0 | 2847 |

Les écarts de LCP vont dans les deux sens : ils relèvent du bruit de mesure. JavaScript non compressé chargé par l'accueil : 1 325,7 Ko → 1 330,2 Ko pour les lots 014 à 016, dont 0,9 Ko pour 016.

## `main` → 018
Accueil, 390×844, sombre, cache froid, médiane de 3 passes entrelacées, poste chargé par une autre compilation : à lire comme une comparaison, pas comme des valeurs absolues. JavaScript reçu pendant l'observation seulement (1,5 s, ou 3,5 s en « lent »).

| Réseau | LCP avant (ms) | LCP après (ms) | CLS | JavaScript avant → après (Ko) |
|---|---|---|---|---|
| normal | 760 | 636 | 0 → 0 | 498,3 → 499,6 |
| lent | 2324 | 2176 | 0 → 0 | 630,6 → 640,4 |

`motion:130` rejoué en alternance sous la même charge : 2 réussites sur 6 sur `main`, 2 sur 6 sur 018.

## Reste à exécuter
Suite Laravel complète sur 018 : elle couvre aussi les corrections de 017 et le nouveau test des articles.
