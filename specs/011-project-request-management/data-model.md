# Data Model

## `project_requests`
| Champ | Type | Règle |
|---|---|---|
| `submission_id` | uuid unique | clé anti double envoi |
| `reference` | 10 car., unique | `P-` + 8 caractères aléatoires sans ambiguïté |
| `name`, `email` | 120, 254 | obligatoires |
| `phone?` | 30 | obligatoire si `preferred_contact` = `phone` |
| `customer_type` | `individual`, `professional` | |
| `company?` | 160 | |
| `project_types` | json, libellés | ≥ 1 |
| `project_stage`, `budget_range?` | libellé | |
| `description` | 5000 | obligatoire, ≥ 10 |
| `objectives?`, `desired_features?` | 2000, 3000 | |
| `existing_url?` | 500 | `http(s)` seulement |
| `desired_deadline?`, `availability?` | 120, 200 | texte libre |
| `hosting_required?`, `maintenance_required?` | `yes`, `no`, `unknown` | |
| `preferred_contact` | `email`, `phone`, `video` | |
| `privacy_notice_version` | date | version de la page affichée |
| `status` | défaut `new` | 12 valeurs, voir la spec |
| `notified_at?`, `acknowledged_at?`, `mail_error?` | | suivi des e-mails ; `mail_error` = cause courte, jamais le message SMTP |
| `created_at`, `updated_at` | | `updated_at` = dernière activité, sert à la purge |

## `project_request_events`
`project_request_id` (cascade), `user_id?` (mis à nul si le compte disparaît), `type` (`status`, `note`, `export`),
`from_status?`, `to_status?`, `note?`, `created_at`. Une seule table pour l'historique et les notes. Un export
n'est pas une activité : il ne repousse pas la purge.

## `project_request_options`
`kind` (`type`, `stage`, `budget`), `slug` (unique par `kind`), `label`, `position`, `is_active`. Le formulaire envoie
le `slug` ; le **libellé** est copié dans la demande, qui reste lisible si l'option change.

## `jobs`, `failed_jobs`
Tables standard de Laravel. La charge utile ne porte que l'identifiant de la demande.

## Purge
`updated_at` antérieur à `CONTACT_RETENTION_MONTHS` (12), sauf `accepted`, `in_progress`, `done`, et les archivées qui sont passées par l'un d'eux. Une valeur vide, nulle
ou négative vaut 12.

## Plus tard
`project_request_files` avec les pièces jointes (D3).
