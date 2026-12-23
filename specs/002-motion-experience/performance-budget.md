# Budget de performance et état initial

## État initial (2026-12-23, commit bf9f6fa)

Typecheck OK · Vitest 74/74 · Playwright 9/9 · build OK. Captures : [baseline/](baseline/).

Conditions : **laboratoire**, build de production local, Chromium Playwright, Intel Iris Plus 655
(Metal), réseau local, sans bridage CPU/réseau. Les « mobiles » sont des fenêtres de bureau
redimensionnées (pointeur fin, pas un vrai appareil). Aucune donnée terrain. INP non mesuré.
Une seule passe par résolution : variance inconnue.

| Fenêtre | LCP | CLS | img/s repos | img/s scroll | layouts/s repos | thread principal scroll |
|---|---|---|---|---|---|---|
| 360×640 | 13,2 s ¹ | 1,01 ² | 59,3 | 36,0 ¹ | 120 | 19,5 % |
| 390×844 | 0,26 s | 1,01 | 59,8 | 47,9 | 120 | 21,3 % |
| 768×1024 | 0,22 s | 1,00 | 59,7 | 53,3 | 120 | 25,8 % |
| 1440×900 | 0,22 s | 0,63 | 55,5 | 56,5 | 112 | 25,7 % |
| 1920×1080 | 0,20 s | 0,56 | 59,8 | 58,0 | 120 | 37,8 % |

¹ Première page du lancement (compilation GPU à froid, tâche longue de 4 s) : à re-mesurer, non
retenu. Un second passage à 360×640 donne un LCP de 0,21 s.
² Non recalculé sur le second passage (un seul décalage de 1,0, même cause).

Au repos : 6 rappels rAF par image, 120 recalculs de style/s, 0,7–0,85 ms de script par image.
Scroll : ~7 rappels rAF par image, 0,9–1,1 ms de script. p95 d'intervalle ≈ 16,8 ms partout : les
baisses de cadence moyenne viennent d'images ponctuellement longues ou manquées.
Aucune erreur console aux cinq résolutions.

Bundle : chunk principal de la page d'accueil 545 Ko (145 Ko gzip), total serveur+client 2,5 Mo.

## Budget cible

| Mesure | Cible |
|---|---|
| LCP / CLS / INP | < 2,5 s / < 0,1 / < 200 ms |
| img/s scroll, 1440×900 et 1920×1080, médiane de 3 passes | ≥ 58 |
| Image à 60 Hz | 16,67 ms, dont script ≤ 4 ms |
| Layouts au repos | 0 par image |
| Boucles rAF au repos | ≤ 2 (moteur, scroll) |
| Établissement de la scène (95 %) | < 450 ms, ±10 % entre 30 et 144 img/s |
| JS de la page d'accueil | ≤ +5 % gzip par rapport à l'initial |

## Protocole avant/après

Même machine, même script (`e2e/perf.mjs`, à créer en phase 0 à partir de la mesure ci-dessus),
3 passes et médiane, première page jetée. Vrai mobile et 120 Hz : mesure manuelle à faire.
