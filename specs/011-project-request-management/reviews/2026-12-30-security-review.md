# Revue de sécurité — 2026-12-30 (agent `security-reviewer`, lecture seule)

Aucun constat critique ni élevé ; 4 moyens, 5 faibles. Corrections : T017 à T021.

| Id | Gravité | Constat | Suite |
|---|---|---|---|
| M1 | moyenne | Un nom ou un e-mail cherché dans l'admin passait dans l'adresse, donc dans les journaux nginx | Corrigé : recherche hors de l'URL |
| M2 | moyenne | L'accusé de réception permettait d'inonder un tiers (`+suffixe`, plusieurs IP) | Corrigé : 3 par jour et par boîte, 50 par jour en tout |
| M3 | moyenne | `EDGE_TRUSTED_PROXY` oublié : quota commun à tous les visiteurs | Corrigé : variable obligatoire en production. Terminateur TLS sur la même machine : ne publier l'edge que sur `127.0.0.1` |
| M4 | moyenne | Limite de 64 Ko contournable ; une requête SQL par élément d'un tableau non borné | Corrigé |
| F1 | faible | Un formulaire HTML d'un autre site pouvait déposer une demande | Corrigé : JSON exigé (415) |
| F2 | faible | Cinq envois invalides bloquaient l'adresse d'un tiers | Corrigé : plus de limite par e-mail sur la route |
| F3 | faible | Formule possible si l'export est ouvert avec la virgule comme séparateur | Corrigé : toutes les cellules entre guillemets |
| F4 | faible | Sauvegardes en clair, sans rotation automatique | Ouvert : consigne dans `backend/README.md`, chiffrement et rotation à décider avec l'hébergement |
| F5 | faible | La trace d'export disparaissait avec la demande | Corrigé : ligne de journal sans donnée personnelle. Le journal vit dans le conteneur : il se perd à son remplacement |

Préexistant, hors lot : 25 Mo acceptés sur les autres `/api/` ; ports de développement publiés sur toutes les interfaces ;
`v-html` de `BlockRenderer.vue` ; pas de second facteur sur `/admin`.

Non vérifié : `npm audit`, `composer audit`, ouverture de l'export dans un tableur.

## Second passage, automatique, après l'ouverture de la PR

| Gravité | Constat | Suite |
|---|---|---|
| moyenne | F1 incomplet : `text/plain; a=/json` passait pour du JSON | Corrigé (T022) : type exact |
| moyenne | M2 incomplet : points Gmail, `googlemail.com`, commentaires et guillemets dans l'adresse | Corrigé (T022) : validation stricte, clé normalisée |
