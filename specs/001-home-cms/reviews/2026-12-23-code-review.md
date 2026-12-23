# /code-review high main...HEAD (2026-12-23)

Constats non revérifiés à l'exécution (build, tests et Docker non lancés par la revue).

| Constat | Décision |
| --- | --- |
| Ports et montage non retirés en prod (préexistant) | À corriger : T044 |
| Volume `backend_code` masque l'image (préexistant) | À corriger : T046 |
| Erreurs Filament muettes hors `k` (complète T039) | À corriger : T048 |
| Build prod, timeout, seed absent, footer mobile, longueurs, `/\host`, Composer/Docker | Déjà couverts : T034-T036, T038, T040-T042 |
| Admin par défaut, `canAccessPanel` (préexistant) | À corriger : T045 |
| `$` PHP accepte un saut de ligne final | À corriger : T047 |
| `profile.repo` vide | Déjà couvert : T037 |
