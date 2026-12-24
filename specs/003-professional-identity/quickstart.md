# Validation : Identité professionnelle

## Avant de modifier
```bash
npm run typecheck && npm test && npm run test:e2e   # e2e compile le site
```
Noter les résultats. PHP est absent du poste : tests backend via Docker (`docker compose exec api php artisan test`, pile démarrée) ou la CI. Faire les captures « avant » : 360×640, 390×844, 1440×900, deux thèmes, mouvement normal et réduit.

## Après
1. Mêmes commandes, tout vert. Mêmes captures « après ».
2. HTML brut (`curl`) de `/` et `/parcours` : textes, titre, description, `addressRegion`, LinkedIn ; ni « Architecte logiciel » ni « Paris ».
3. `public/og-image.png` : nouveau rôle, nouvelle localisation.
4. Cartes embarquées : tabulation sans arrêt, curseur sans « ouvrir », inclinaison et lancer présents.
5. À propos → `/parcours` au clavier → retour du navigateur : position retrouvée, aucune erreur console.
6. Méthode à 1280×720, 1024×768 et 360×640 : schéma visible, aucun débordement horizontal.
7. Stack à 360×640 : chaque description entière au toucher ou au focus.
8. CMS actif : suivre [guide-filament.md](guide-filament.md) sur une base locale remplie ; mettre `/projets/identite` en lien d'un projet → carte en lecture seule.
9. `git diff main --stat` : `storyline.ts`, `motion.ts`, `useExperience.ts`, `homeContent.ts`, `HomeContentRules.php` et `package.json` absents.
