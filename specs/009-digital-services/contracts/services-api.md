# Contrat : `GET /api/v1/services`

Public, lecture seule. Tableau des fiches publiées, dans l'ordre de l'admin ; `[]` si aucune.
Garde du front : `shared/services.ts` (`isServiceList`). Exemple : `shared/services.json`.

```json
[{ "slug": "", "name": "", "title": "", "need": "", "lead": "", "body": "", "offers": [""], "examples": [""],
   "steps": [{ "b": "", "p": "" }], "costs": [{ "k": "", "p": "" }], "faq": [{ "q": "", "a": "" }], "description": "" }]
```

Ni identifiant, ni date, ni état de publication. Un brouillon n'apparaît jamais.

| Réponse | `/services` | `/services/[slug]` |
|---|---|---|
| Liste valide | la liste | la fiche, ou 404 |
| Panne, délai dépassé, réponse illisible | liste embarquée | fiche embarquée, sinon 503 |
| Sans API | liste embarquée | fiche embarquée, sinon 404 |
