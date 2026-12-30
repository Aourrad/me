# Contrat articles (ajouts)

`GET /api/v1/articles` (carte) et `GET /api/v1/articles/{slug}` ajoutent :

| Champ | Type | Sens |
|---|---|---|
| `category` | `{ key, label } \| null` | catégorie de la liste fixe |
| `service` | `string \| null` | article complet ; prestation publiée ou `intelligence-artificielle` |
| `study` | `string \| null` | article complet ; étude de cas publiée |
| `locale` | `string` | `fr` |
| `description` | `string` | description SEO, sinon le résumé (article complet seulement) |

`kicker` vide : `JOURNAL · <catégorie>`.
