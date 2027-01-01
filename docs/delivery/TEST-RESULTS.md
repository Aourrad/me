# Résultats des tests

Poste de développement sans GPU, partagé avec d'autres projets : les tests de défilement chronométrés échouent par intermittence sous charge, y compris sur `main`.

| Version | Typecheck | Vitest | PHPUnit | Playwright |
|---|---|---|---|---|
| Référence `main` 59de632 | ok | 180/180 | 194 | 190/194 ; les 4 échecs passent isolément |
| 014 | ok | 180/180 | 209 | 193/200 ; les 7 échecs (défilement) passent isolément |
| 015 | ok | 182/182 | non concerné | 208/224 ; les 8 échecs et les 8 tests non lancés passent ensuite (16/16) |
| 016 | ok | 182/182 | non concerné | 231/232 ; `motion:130`, chronométré, passe isolément et échoue aussi sur `main` sous charge |
| 017 | ok | 183/183 | 210/212 puis les deux classes corrigées passent ; suite complète à rejouer | 228/233 ; les 5 échecs (défilement, machine chargée) passent isolément |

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
