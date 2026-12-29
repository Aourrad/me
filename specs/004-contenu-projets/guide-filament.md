# Saisir les nouveaux champs (base déjà remplie)

1. Sauvegarder : `docker compose exec db pg_dump -U epure epure > epure-avant-004.sql`.
2. Dans `/admin`, « Contenu de la home » : reporter les textes de `shared/home-content.json`.
   - À propos : titre, introduction, « Domaines de compétences ».
   - Projets : texte de chaque carte et bloc « Fiche détaillée ».
   - FAQ : onglet « Questions fréquentes ».
3. Enregistrer, puis vérifier que le pied de page indique « Contenu servi par Laravel + Filament ».
