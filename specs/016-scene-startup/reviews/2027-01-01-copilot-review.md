# Revue automatique Copilot de la PR 16 — 2027-01-01

| # | Remarque | Conclusion | Test (`e2e/loader.spec.ts`) |
|---|---|---|---|
| 1 | Mouvement réduit activé pendant l'attente : le motif resterait affiché | Infondée : `app.vue` remonte la page au changement du réglage, et le motif part avec elle. Aucun code changé | « mouvement réduit activé pendant l'attente », limite de 3 s neutralisée |
| 2 | Le voile reste derrière un titre de nouveau masqué | Confirmée et corrigée : `useTitleReveal.ts` expose la visibilité courante (`shown`), qui pilote le voile | « voile du titre », en échec avant la correction |

Ajout hors remarques : les étoiles du décor trop proches de la caméra, visibles comme des carrés, sont omises (`starField`, testé dans `test/morph.spec.ts`).
