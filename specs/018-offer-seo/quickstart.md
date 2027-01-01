# Vérification — lot 018
1. `npm test`, `npm run build`, `npx playwright test e2e/home`, tests Laravel (`backend/README.md`).
2. `php artisan db:seed --class=ArticleDraftSeeder` : cinq brouillons dans « Journal », rien sur `/articles`. Relancer : aucune retouche perdue.
3. Base existante : `php artisan content:import --replace=hero` montre le changement ; ajouter `--apply` l'écrit.
