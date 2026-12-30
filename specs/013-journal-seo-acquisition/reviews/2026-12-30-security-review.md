# Revue de sécurité : 2026-12-30
Aucune faille critique, haute ou moyenne.

| Gravité | Constat | Suite |
|---|---|---|
| Faible | Slug d'une étude ou prestation en brouillon exposé par l'API | corrigé (T008) |
| Faible | `data.type` d'un bloc contournait l'assainissement | corrigé (T008) |
| Faible | Adresse de prototype : tabulation acceptée ; pas de `sandbox` ; règle au formulaire seulement | tabulation corrigée (T008) ; reste laissé : admin seul, un `sandbox` casserait le prototype |

Sans constat : XSS des paragraphes et du JSON-LD, brouillons et dates futures, mesure (catégorie fixe), secrets.
