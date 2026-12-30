# Ajouts au contrat `GET /api/v1/home`

| Champ | Règle |
|---|---|
| `ia.nodes[].example`, `ia.nodes[].benefit` | facultatifs, 1–200 |
| `iaPage` | bloc facultatif ; présent, il est complet |
| `iaPage.title`, `iaPage.lead` | 1–120, 1–400 |
| `iaPage.notions` | 1 à 10 × `k` 1–40 (unique), `d` 1–300 |
| `iaPage.rules` | 1 à 8 × `k` 1–40 (unique), `d` 1–300 |

`null` refusé. Garde `shared/homeContent.ts`, règles `HomeContentRules.php`, fixtures partagées.
