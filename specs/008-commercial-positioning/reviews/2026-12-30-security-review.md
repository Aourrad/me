# Revue de sécurité — 2026-12-30 (agent `security-reviewer`, lecture seule)

Aucun constat critique, élevé ou moyen.

| Gravité | Constat | Suite |
|---|---|---|
| Faible, préexistant | Les règles du contenu ne rejettent pas une clé inconnue, qui serait publiée par l'API | Hors lot : admin seulement, jamais affichée |
| À vérifier | JSON-LD des articles sans échappement de `<` | Sans objet : Unhead échappe, vérifié à l'exécution |

À savoir : vider Parcours dans l'admin rétablit la liste par défaut ; la retirer du site demande une modification du code.
Non vérifié : `npm audit`, `composer audit`.
