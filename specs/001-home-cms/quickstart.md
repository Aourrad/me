# Quickstart — validation 001-home-cms

## Sans backend (poste local, CI)
```bash
npm ci
npm run typecheck && npm test        # garde, variantes, copies, fetchHome
npx playwright install chromium
npm run test:e2e                     # data-source="static", ids/ordre des sections
```
Attendu : tout vert ; la home montre le contenu embarqué et le colophon « Contenu embarqué ».

## Avec backend (Docker)
```bash
make up && make migrate && make seed    # sème home + exemple
docker compose exec api php artisan test
```
1. Ouvrir http://localhost:3000 : colophon « Contenu servi par Laravel + Filament », `data-source="cms"`.
2. Aller sur un article puis revenir sur `/` : toujours `cms`.
3. http://localhost:8000/admin → « Contenu de la home » : modifier un projet, enregistrer, recharger `/` → visible.
4. Saisir `javascript:alert(1)` en lien ou une 4e étape → refusé.
5. `docker compose stop api` puis recharger `/` (avec `?debug`) → `fallback`, raison affichée, page sans erreur.
