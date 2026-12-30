# Revue de code — 2026-12-30 (agent `code-reviewer`, lecture seule)

Aucun constat critique ou élevé.

| Gravité | Constat | Suite |
|---|---|---|
| Moyenne | Le test « texte au serveur » passait grâce au payload, même sans texte rendu | Corrigé (T010) : scripts retirés avant la vérification |
| Moyenne | Une espace insécable seule, acceptée par l'admin, faisait rejeter toute la liste par le front | Corrigé (T010) : la garde refuse seulement le texte vide |
| Faible | API muette : le délai des prestations s'ajoute à celui de la home | Cause préexistante : la home est demandée 2 à 4 fois par page (`/coulisses` : 5 s). Tâche séparée proposée |
| Hors lot | JSON-LD des articles sans échappement explicite | Unhead échappe (vérifié au lot 008) |
