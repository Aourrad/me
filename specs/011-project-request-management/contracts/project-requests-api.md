# Contrat : demandes de projets

## `GET /api/v1/project-requests/form`
Tout ce dont `/contact`, `/mentions-legales` et `/confidentialite` ont besoin.
```json
{
  "open": true,
  "retentionMonths": 12,
  "legal": { "name": "", "status": "", "siret": "", "address": "", "phone": "", "vat": null,
             "hostName": "", "hostAddress": "", "hostPhone": "" },
  "limits": { "name": 120, "description": 5000 },
  "types": [{ "slug": "application-web", "label": "Application web" }],
  "stages": [], "budgets": []
}
```
`legal` vaut `null` s'il manque une information obligatoire (toutes sauf `vat`). `open` est faux si `legal` est nul **en
production**. `limits` est la seule définition des bornes : le navigateur les applique, le serveur les vérifie.
Réponse absente ou invalide : la page affiche le lien e-mail.

## `POST /api/v1/project-requests`
JSON. Champs du [modèle](../data-model.md) (`project_types`, `project_stage`, `budget_range` : `slug`), plus
`submission_id`, `website` (champ piège, doit rester vide) et `elapsed_ms`.

Obligatoires : `submission_id`, `project_types` (≥ 1), `project_stage`, `description`, `name`, `email`,
`customer_type`, `preferred_contact`, `privacy_notice_version`, `elapsed_ms`.

| Code | Cas |
|---|---|
| 201 `{ "reference": "…" }` | enregistrée |
| 200, même corps | `submission_id` déjà connu |
| 422 `{ "message", "errors" }` | validation |
| 429 | plus de 5/min ou 20/h par adresse IP (réseau /64 en IPv6) |
| 415 | corps qui n'est pas du JSON |
| 503 | formulaire fermé ou enregistrement impossible |

Un envoi piégé (`website` rempli, ou `elapsed_ms` < 3000) reçoit 201 avec une référence factice, sans enregistrement.
L'e-mail part d'une file, après la réponse ; accusés limités à 3 par jour et par adresse, 50 par jour en tout. Corps limité à 64 Ko par l'edge.
