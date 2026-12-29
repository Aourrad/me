# Contrat : lecture des articles côté Nuxt

API active si `public.cmsEnabled` ou si une base d'API est renseignée. Base vide et API active : URL relative
(navigateur) ou `apiInternalBase` (serveur). Délai : 3 s.

| Situation | `/articles/{slug}` | `/articles` |
|---|---|---|
| API inactive | démonstration ; slug inconnu 404 | démonstration |
| 200 conforme | article | liste, éventuellement vide |
| 404 | 404 | 503 |
| 5xx ou réseau | 503 | 503 |
| Délai dépassé | 504 | 504 |
| Corps non conforme | 502 | 502 |

« Lire ensuite » : en cas d'échec de la liste, le bloc est masqué et l'article reste affiché. L'API Laravel ne
change pas. Le plan du site continue d'ignorer les articles de démonstration.
