# Ajouts au contrat `GET /api/v1/home`

Trois blocs **facultatifs**. Présent, un bloc est complet ; absent, la version embarquée le remplace.

| Bloc | Champs |
|---|---|
| `hero` | `tagline` 1–120, `lead` 1–400, `mark` 1–120 |
| `footer` | `title` 1–120, `body` 1–400 |
| `parcours` | `items` : 1 à 12 × `period` 1–60, `company` 1–60, `role` 1–80, `text` 1–400 |

`null` refusé, comme ailleurs. Garde `shared/homeContent.ts`, règles `HomeContentRules.php`, fixtures partagées.
`content:import` ajoute les blocs manquants sans rien remplacer.
