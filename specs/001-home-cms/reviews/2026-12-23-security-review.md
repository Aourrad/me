# Revue de sécurité main...HEAD (2026-12-23)

| Constat | Gravité | Décision |
| --- | --- | --- |
| S1 ports et montage ouverts en prod (vérifié par `docker compose config`) | Haute | À corriger : T044 |
| S2 admin `password` semé en prod (lecture du code) | Haute | À corriger : T045 |
| S3 `canAccessPanel` toujours vrai | Moyenne | À corriger : T045 |
| S4 `\n`/`\r` contournent `PATH` | Moyenne | À corriger : T047 |
| S5 pas de TLS à l'edge | Moyenne | Reporté : dépend de l'hébergement (terminaison TLS non décidée) ; cookie sécurisé dans T049 |
| S6 limitation de connexion partagée | Basse | À corriger : T049 |
| S7 volume `backend_code` | Basse | À corriger : T046 |
| S8 durcissement CI | Basse | À corriger : T050 |

Hors diff, non examiné : `v-html` de BlockRenderer.vue.
