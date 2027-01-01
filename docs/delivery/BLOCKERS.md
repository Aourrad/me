# Points qui attendent le propriétaire

Aucun ne bloque le code.

| Lot | Point | À faire |
|---|---|---|
| 014 | `.env.example` n'a pas été modifié : l'accès aux fichiers `.env*` est interdit à l'agent | ajouter `TURNSTILE_ENABLED=`, `TURNSTILE_SITE_KEY=`, `TURNSTILE_SECRET_KEY=`, `TURNSTILE_HOSTNAMES=` et `NUXT_PUBLIC_TURNSTILE_SITE_KEY=`, vides (détail : `backend/README.md`) |
| 014 | Clés Turnstile réelles | les créer chez Cloudflare, les renseigner, puis faire un envoi réel |
| 017 | Rust, Cloudflare, React, VPN et GitHub sont affichés dans la Stack sans que le dépôt prouve cette expérience | confirmer chacun avant la mise en ligne, ou retirer la carte ou le nom |
| 017 | Mentions « Inclus », « En option », « Facturé par un fournisseur », « À étudier ensemble » des onze mesures d'hébergement | les relire : elles engagent l'offre |
