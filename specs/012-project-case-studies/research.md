# Research : études de cas

- **R1 Même socle que les prestations.** `GET /api/v1/case-studies` renvoie les études publiées complètes ; garde et repli embarqué
  dans `shared/`. La lecture avec repli de `shared/services.ts` devient commune (`shared/cmsList.ts`) au lieu d'être recopiée.
- **R2 Champs fixes, presque tous facultatifs.** Obligatoires : nom, titre, introduction, description, problème, rôle, solution. Le reste
  est absent de la page s'il est vide (FR-003) : un brouillon court reste honnête.
- **R3 Lien fiche ↔ étude (FR-002, FR-004).** La carte garde son champ `href`. Le routeur accepte tout `/projets/x` : la règle de lien
  consulte donc la liste des études publiées, sinon un brouillon donnerait un lien vers une 404.
- **R4 Contenus déjà en base.** Leurs cartes pointent vers `#projets`, valeur d'attente. `content:import` la remplace par l'adresse livrée
  quand le titre correspond ; un lien choisi dans l'admin n'est jamais modifié.
- **R5 Publication confirmée (FR-001).** Une action avec case à cocher remplace l'interrupteur ; dépublier reste immédiat.
- **R6 Amorçage par la migration**, comme les prestations : `db:seed` n'écrase pas l'admin. Brouillons côté backend seulement.
- **R7 Panne.** La copie embarquée ne contient qu'ÉPURE, déjà publique. Une autre étude répond alors 503, pas 404.
