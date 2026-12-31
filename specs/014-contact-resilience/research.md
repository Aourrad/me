# Research : 014

- **Siteverify** (developers.cloudflare.com/turnstile, lu le 2026-12-31) : `POST https://challenges.cloudflare.com/turnstile/v0/siteverify`, JSON ou formulaire, `secret` et `response`. Réponse `success`, `hostname`, `action`, `error-codes`. Jeton : 300 s, un usage, 2048 caractères au plus.
- **Clés de test** : le secret `1x…AA` répond `example.com` sans `action`. Les contrôles de domaine et d'action ne s'appliquent donc pas aux clés de test, refusées en production.
- **Script** : `api.js?render=explicit`, à charger depuis l'adresse officielle (ni copie ni proxy). Composant `flexible`, 300 px au moins : tient à 360 px.
- **Double envoi simultané** : le second jeton peut revenir « déjà consommé » alors que la demande est écrite. Décision : après un refus, relire `submission_id` avant de répondre.
- **Panne du CMS** — 503 plutôt qu'une copie versionnée. Alternative écartée : copie en mémoire du serveur, fausse si la dépublication précède la panne sans lecture entre les deux.
- **Délais** — lancer les lectures ensemble plutôt qu'un budget global. Alternative écartée : une échéance commune ferait échouer une API lente mais correcte.
