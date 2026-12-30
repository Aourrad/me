# Quickstart : vérifier le lot 013
1. Sans article publié : pas de « Journal » au pied de l'accueil, ni `/articles` au plan du site ; `/articles` dit qu'il n'y en a pas.
2. Admin, « Journal » : publier exige date, résumé, catégorie et prestation. Une date future laisse l'article invisible.
3. Publié : « Journal » apparaît au pied ; l'article a titre, description, canonique, fil d'Ariane, lien vers la prestation (et l'étude).

Déploiement : `php artisan migrate`.
