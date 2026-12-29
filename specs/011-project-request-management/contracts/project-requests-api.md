# Contrat : `POST /api/v1/project-requests`

JSON. Champs du modèle, plus `submission_id`, `website` (champ piège, doit rester vide) et `elapsed_ms`.

Obligatoires : `submission_id`, `project_types` (≥ 1), `project_stage`, `description`, `name`, `email`,
`customer_type`, `preferred_contact`, `privacy_notice_version`.

| Code | Cas |
|---|---|
| 201 `{ "reference": "…" }` | enregistrée |
| 200, même corps | `submission_id` déjà connu |
| 422 `{ "message", "errors" }` | validation |
| 429 | trop de demandes |
| 503 | enregistrement impossible |

Un envoi piégé reçoit une réponse de succès sans enregistrement. L'envoi d'e-mail a lieu après la réponse.
Bornes de longueur fixées au plan du lot, identiques côté navigateur et serveur.
