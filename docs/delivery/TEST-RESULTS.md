# Résultats des tests

Poste de développement sans GPU, partagé avec d'autres projets : les tests de défilement chronométrés échouent par intermittence sous charge, y compris sur `main`.

| Version | Typecheck | Vitest | PHPUnit | Playwright |
|---|---|---|---|---|
| Référence `main` 59de632 | ok | 180/180 | 194 | 190/194 ; les 4 échecs passent isolément |
| 014 | ok | 180/180 | 209 | 193/200 ; les 7 échecs (défilement) passent isolément |
| 015 | ok | 182/182 | non concerné | 208/224 ; les 8 échecs et les 8 tests non lancés passent ensuite (16/16) |

014, mesure locale : accueil avec API bloquée 1,53 s (3,06 s relevées par l'audit), un appel par ressource.
Non vérifié en 014 : service Turnstile réel, e-mail réel.
