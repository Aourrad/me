# État initial (2026-12-24, avant tout changement)

| Vérification | Résultat |
|---|---|
| `npm run typecheck` | OK |
| `npm test` | 100/100 (7 fichiers) |
| `npx playwright test` (compile le site) | 61/61 |
| `php artisan test` (Docker, image epure-test-api, copie hors dépôt, `APP_ENV=testing`) | 62/62 |

Captures « avant » : [baseline/](baseline/).
