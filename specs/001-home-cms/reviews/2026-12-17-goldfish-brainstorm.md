# Revue Goldfish — brainstorm (2026-12-17, décisions 2026-12-18)

Mode BRAINSTORM, 7 reviewers sans contexte. Rapport brut : `goldfish-raw/brainstorm_findings.md`.
Brief résultant : `goldfish-raw/concepts_brief.md`. Bilan : 2 Blockers, 12 Majors, 6 Nits.

## Réflexion

Les reviewers valident la séparation structure (code) / contenu (CMS). Les risques portent sur la
constitution, le formulaire Filament qui permet de modifier la structure, la nouvelle section
(qui est de la structure) et l'absence de CI et de tests backend.

## Décision par constat

| Constat | Décision | Suite |
| --- | --- | --- |
| B1 Principe V contredit le concept | Corrigé (à faire) : amendement MINOR 1.1.0 | avant `/speckit-specify` |
| B2 Builder Filament et stockage | Corrigé (à faire) : colonne `sections` sur `Page`, `GET /api/v1/home`, formulaire à champs fixes | design |
| M1 Nouvelle section = structure | Corrigé : colophon hors du menu | design |
| M2 Frontière code/CMS | Corrigé : `profile` et SEO dans le code, tableau section × champ dans le design | design |
| M3 Pas de CI | Corrigé (à faire) : fixture, test Feature, Vitest, e2e, workflow minimal | design |
| M4 Bornes et garde | Corrigé (à faire) : garde TS sans dépendance, 3 étapes, nœuds IA bornés, texte brut | design |
| M5 Granularité du repli | Corrigé : global, indicateur `cms`/`fallback`/`static` | design |
| M6 Délai et nouvel essai | Corrigé : 1500 ms, sans nouvel essai (retry ofetch à vérifier) | design |
| M7 Cache | Corrigé : cache Laravel invalidé à l'enregistrement, jamais de cache du repli | design |
| M8 Contenu en double | Corrigé : source dans `shared/`, copie dans `backend/` (contexte Docker `./backend`), test d'égalité ; seeder sans écrasement | design |
| M9 Ancien contrat | Corrigé (à faire) : suppression dans la même feature | design |
| M10 Démo = code Laravel | Accepté : effort porté sur le backend ; hébergement prod à préciser | design |
| M11 Repli silencieux | Corrigé : `console.warn` SSR et `?debug` | design |
| M12 Sécurité | Corrigé : liens https ou relatifs, texte brut, `/admin` protégé | design |
| N1–N6 | Acceptés (libellé neutre de l'indicateur, pas d'OpenAPI, délai chiffré, plan du design, ordre de déploiement, vocabulaire) | design |
| N2 JSON Schema / `version` | Contesté : fixture seule | — |
