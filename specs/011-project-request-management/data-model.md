# Data Model

## `project_requests`
`id`, `submission_id` (uuid unique), `reference` (unique, aléatoire), `name`, `email`, `phone?`,
`customer_type` (particulier, professionnel), `company?`, `project_types` (json), `project_stage`,
`description`, `objectives?`, `existing_url?`, `desired_features?`, `budget_range?`, `desired_deadline?`,
`hosting_required?`, `maintenance_required?`, `preferred_contact`, `availability?`,
`privacy_notice_version`, `status` (défaut `new`), `notified_at?`, `acknowledged_at?`, horodatages.

## `project_request_events`
`id`, `project_request_id` (cascade), `user_id?`, `type` (statut, note, export), `from_status?`, `to_status?`,
`note?`, `created_at`. Une seule table pour l'historique et les notes internes.

## Listes
Types de prestation, états du projet et tranches de budget : options administrables ; la valeur choisie est
copiée dans la demande, pour rester lisible si l'option change.

## Plus tard
`project_request_files` avec les pièces jointes (D3).
