# Quickstart : vérifier le lot 012
1. `/` : sous les trois cartes, la liste « Études de cas » mène à `/projets/epure`.
2. L'étude : lecture simple, puis technique ; « J'ai un projet similaire » ouvre `/contact` avec la prestation cochée.
3. Admin, « Études de cas » : quatre études, trois en brouillon. Publier demande une confirmation. Une fois publiée, l'étude apparaît
   dans la liste, dans la fiche de la carte correspondante et au plan du site. Dépublier : sa page répond 404.
4. API arrêtée : `/projets/epure` reste lisible.

Déploiement : `php artisan migrate` crée la table et les quatre études ; `php artisan content:import --apply` relie les cartes existantes.
