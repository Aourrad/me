# Quickstart : vérifier le lot 009
1. `/` : « Découvrir mes services » dans le premier écran, « Services » dans le menu, cinq liens sous À propos.
2. `/services` : cinq prestations ; chacune ouvre sa fiche.
3. Une fiche : besoin, prestations, exemples, déroulé, coûts à prévoir, questions ; le bouton ouvre `/contact` avec la prestation cochée.
4. Admin, « Services » : huit fiches, trois en brouillon. Activer « Publié » sur l'une : elle apparaît dans la liste, l'accueil et le plan
   du site. Désactiver : sa page répond 404.
5. API arrêtée : `/services` et les cinq fiches restent lisibles.

Déploiement : `php artisan migrate` crée la table et les huit fiches.
