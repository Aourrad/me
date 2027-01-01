# Contrat : demandes de projets (complète celui du lot 011)

## `GET /api/v1/project-requests/form`
Ajout : `"protection": "turnstile" | null`. Absent (ancienne API) : `null`. Vérification exigée mais mal configurée : `open` vaut `false`.
Le front sans clé publique ferme aussi le formulaire si `protection` n'est pas nul.

## `POST /api/v1/project-requests`
Ajout : `verification` (jeton, 2048 caractères au plus). `elapsed_ms` n'est plus lu.

| Code | Cas |
|---|---|
| 200 `{ "reference" }` | `submission_id` déjà enregistré : sans nouvelle vérification, même formulaire fermé ou champ piège rempli |
| 201 `{ "reference" }` | enregistrée ; seule autre réponse qui porte une référence |
| 422 `{ "message", "code": "blocked" }` | champ piège rempli |
| 422 `{ "message", "code": "verification" }` | jeton absent, refusé, expiré, consommé, autre domaine ou action |
| 503 `{ "message", "code": "verification-unavailable" }` | service injoignable, trop lent ou secret refusé |
| 503 `{ "message" }`, sans `code` | formulaire fermé, ou même `submission_id` encore en cours d'enregistrement après 10 s : issue inconnue, à renvoyer avec le même identifiant |

## Listes du CMS (`services`, `case-studies`, `articles`)
| Installation | Réponse valide | Panne ou réponse illisible |
|---|---|---|
| sans CMS | — | copie embarquée |
| CMS configuré | liste de l'API, même vide | aucune fiche ; `/services`, `/services/x`, `/projets/x` et `/sitemap.xml` : 503 |
