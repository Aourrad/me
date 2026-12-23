# Contrat — `GET /api/v1/home`

Source de vérité exécutable : `shared/homeContent.ts` (garde), `shared/home-content.json` (valide),
`shared/home-content.invalid.json` (variantes rejetées). Description complète : section « Contrat »
du [design](../../../docs/designs/home-cms.md#contrat-get-apiv1home).

| Code | Corps |
| --- | --- |
| 200 | `HomeContent` (JSON) |
| 404 | ligne `home` ou `sections` absente |

Règles (résumé) : `str(1..N)` texte non vide borné ; `lien` = `https://…` | `/` non suivi de `/` | `#…` ;
`chemin` = `/` non suivi de `/` ; ni blanc ni `/\` dans un lien ou un chemin ; longueurs en points de code ; `k` unique par liste ; aucun `null` ; textes rendus sans `v-html`.

Le front ajoute `source`/`reason` côté client : ils ne font pas partie de la réponse.
