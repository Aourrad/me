# Revue de sécurité main...HEAD (2026-12-23)

| Constat | Gravité | Décision |
| --- | --- | --- |
| S1 ports et montage ouverts en prod (vérifié par `docker compose config`) | Haute | Corrigé : T044 |
| S2 admin `password` semé en prod (lecture du code) | Haute | Corrigé : T045 |
| S3 `canAccessPanel` toujours vrai | Moyenne | Corrigé : T045 |
| S4 `\n`/`\r` contournent `PATH` | Moyenne | Corrigé : T047 |
| S5 pas de TLS à l'edge | Moyenne | Reporté : dépend de l'hébergement (terminaison TLS non décidée) ; cookie sécurisé dans T049 |
| S6 limitation de connexion partagée | Basse | Corrigé : T049 |
| S7 volume `backend_code` | Basse | Corrigé : T046 |
| S8 durcissement CI | Basse | Corrigé : T050 |

Hors diff, non examiné : `v-html` de BlockRenderer.vue.
