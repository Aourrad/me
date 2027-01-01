# Revue de sécurité : 2026-12-31
Relecture statique par un agent indépendant.

| Gravité | Constat | Suite |
|---|---|---|
| Faible | `TURNSTILE_ENABLED` mal orthographié : protection absente sans alerte | corrigé et testé : valeur illisible = exigée |

Sans constat : contournement du jeton, clés de test en production, rejeu de `submission_id`, journaux et cache, SSRF, contenus dépubliés, affichage admin.
Non vérifié : `npm audit`, politique CSP du proxy.
