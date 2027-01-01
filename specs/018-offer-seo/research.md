# Recherche — lot 018
- **Où ranger les articles** : fichier JSON et amorçage à la demande. Écartés : migration (impose cinq brouillons à toute base et aux tests), `content:import` (« Rien à ajouter » deviendrait faux après chaque suppression d'un brouillon).
- **Ne rien écraser** : création si l'adresse est absente (`firstOrCreate`). Écarté : `updateOrCreate`, utilisé pour la démonstration, qui efface les retouches.
- **Longueurs** : 60 et 160 caractères, au-delà desquels les moteurs coupent souvent l'affichage.
- **Lien vers une prestation** : seulement des prestations publiées ; une adresse en brouillon renverrait à la liste.
