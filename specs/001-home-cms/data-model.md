# Data Model — 001-home-cms

Champs, bornes et sens : [contracts/home-api.md](contracts/home-api.md) (reprend le contrat du design).

## Page (existant, `backend/app/Models/Page.php`)
- Ajout : `sections` (JSON nullable, cast `array`, fillable).
- Ligne `slug = home` : porte `sections`. `blocks`/`seo` inutilisés pour cette ligne.
- Ligne `slug = exemple` : exemple de l'ancien chemin à blocs (remplace l'ancien seed `home`).

## HomeContent (contrat)
Sections : `about`, `projets`, `methode`, `ia`, `stack`, `colophon`. Invariants :
- `methode.steps` : exactement 3 ; `ia.nodes` : 3..6 ; `projets.items` : 1..6 ; `stack.items` : 3..8.
- `k` unique par liste ; aucune valeur `null` ; clés inconnues ignorées.

## HomeResult (front, non transmis par l'API)
`{ content: HomeContent, source: 'cms' | 'fallback' | 'static', reason?: 'timeout' | 'http' | 'network' | 'invalid' }`

Transitions : pas de backend configuré → `static` ; appel OK + garde OK → `cms` ; sinon → `fallback` + `reason`.

## InvalidVariant (fixture)
`{ name: string, path: string, value: unknown | "__delete__" }` appliqué à une copie de la fixture valide.
