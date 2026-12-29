# Data Model

## `pages` (ajout)
| Colonne | Type | Règle |
|---|---|---|
| `content_version` | entier, défaut 1 | +1 à chaque écriture de `sections` (admin, import, restauration) |

## `content_revisions` (nouvelle)
| Colonne | Type | Règle |
|---|---|---|
| `id` | bigint | |
| `page_id` | FK `pages`, suppression en cascade | |
| `version` | entier | version que la copie représente |
| `sections` | json | contenu **avant** l'écriture |
| `reason` | texte | `save`, `import`, `restore` |
| `user_id` | FK `users`, nullable | vide pour la ligne de commande |
| `created_at` | horodatage | |

Aucune purge en V1 : quelques Ko par enregistrement. La restauration passe par `HomeContentRules` ; une copie
devenue invalide est refusée. Le contrat de `GET /api/v1/home` ne change pas.
