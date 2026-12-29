# Vérification

`npm run typecheck && npm test && npm run build && npm run test:e2e` (clone temporaire), puis
`php artisan test` dans le conteneur `api` **avec `DB_CONNECTION=sqlite DB_DATABASE=:memory:`**
(les variables du Compose priment sinon sur `phpunit.xml`).

Manuel sur http://localhost:3000 : ouvrir chaque fiche (souris, clavier, 390 px), résumé, FAQ, menu « Méthode ».
