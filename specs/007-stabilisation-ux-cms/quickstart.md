# Quickstart : vérifier le lot 007

```bash
npm run typecheck && npm test && npm run build && npm run test:e2e
(cd backend && php artisan test)
npx playwright test scenes -g "Fin de page" --repeat-each=30
```

1. Méthode à 1280×720 : défiler dans les deux sens, un seul nœud actif.
2. Stack : survol, clic, Tab, tap ; une seule carte.
3. `make setup`, créer un article dans `/admin`, l'ouvrir depuis `/articles` puis actualiser. Arrêter `api` : 503.
4. Accueil : un seul `<h1>` dans le HTML serveur.
5. 390×844, thème clair : textes lisibles devant les particules.
6. `php artisan content:import` puis `--apply`, puis restaurer depuis Filament.
