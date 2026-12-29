# Revue de code — 2026-12-29 (agent `code-reviewer`, lecture seule)

| Gravité | Constat | Suite |
|---|---|---|
| Haute | `content:import` appariait les projets sur `k`, simple rang : fiche collée sur un autre projet | Corrigé : appariement sur le titre, test ajouté |
| Moyenne | Le saut vers l'ancre écraserait la position restaurée (rechargement, retour arrière) | Non retenu : au rechargement le routeur renvoyait déjà à l'ancre avant ce lot ; au retour arrière la position est conservée (essayé en navigateur) |
| Basse | Le voile des surtitres atteignait les cartes du Journal | Corrigé : limité à `.content` |
| Basse | Le test de restauration invalide pouvait passer à tort | Corrigé : notification vérifiée |
