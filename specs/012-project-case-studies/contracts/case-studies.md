# Contrat : `GET /api/v1/case-studies`

Public, lecture seule. Tableau des études publiées, dans l'ordre de l'admin ; `[]` si aucune.
Garde du front : `shared/caseStudies.ts` (`isCaseStudyList`). Exemple : `shared/case-studies.json`.

| Champ | Type |
|---|---|
| `slug`, `name`, `title`, `lead`, `description`, `problem`, `role`, `solution` | texte non vide |
| `context`, `audience`, `architecture`, `lessons`, `next` | texte ou `null` |
| `constraints`, `tools`, `results`, `services` | liste de textes, vide permise (`services` : slugs de prestations) |
| `decisions`, `difficulties` | liste de `{ k, p }`, vide permise |

Ni identifiant, ni date, ni état. Un brouillon n'apparaît jamais.

| Réponse | `/projets/[slug]` | Liste de l'accueil, plan du site |
|---|---|---|
| Liste valide | l'étude, ou 404 | études publiées |
| Panne, délai, réponse illisible | étude embarquée, sinon 503 | études embarquées |
| Sans API | étude embarquée, sinon 404 | études embarquées |
