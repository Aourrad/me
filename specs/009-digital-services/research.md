# Research: Services

- **R1 Une seule route.** `GET /api/v1/services` renvoie les fiches publiées complètes. L'accueil, la liste, la fiche et le plan du
  site lisent la même réponse (quelques fiches de texte), donc une garde et un repli. Une route par fiche n'apporterait qu'un
  second contrat. Les pages ne gardent dans leur payload que les champs affichés.
- **R2 Champs fixes, pas de blocs.** Chaque fiche a le même plan : besoin, prestations, exemples, déroulé, coûts à prévoir, questions.
  Des champs obligatoires garantissent une page complète ; des blocs libres permettraient une page vide.
- **R3 Contenu amorcé par la migration**, comme les choix du formulaire : `db:seed` ne doit pas écraser l'admin et la production
  n'amorce que la home. Les fiches viennent de `services.json` (publiées, copie de `shared/`) et `services-drafts.json` (brouillons).
- **R4 Brouillons côté backend seulement** : dans `shared/`, ils partiraient dans le code envoyé au navigateur.
- **R5 Panne.** Comme la home, une copie embarquée prend le relais. Limite : pendant une panne, une fiche dépubliée depuis peu peut
  réapparaître. Accepté : elle a déjà été publique, et un site sans prestations est pire.
- **R6 Aperçu dans À propos** : une liste de liens sous les compétences, pas une seconde grille de cartes (FR-005). La section n'est pas
  épinglée : sa hauteur est mesurée, la storyline suit.
