# Revue de sécurité — 2026-12-29 (agent `security-reviewer`, lecture seule)

Aucune vulnérabilité introduite ou aggravée.

| Gravité | Constat | Suite |
|---|---|---|
| Basse | `content:import` lisait hors verrou : un enregistrement simultané pouvait être recouvert | Corrigé : lecture et écriture dans la même transaction |
| Préexistant | HTML et URL d'article saisis dans l'admin rendus sans assainissement (`BlockRenderer.vue`, `ArticlePrototype.vue`) | Hors lot, à traiter |

Non vérifié : `npm audit`, `composer audit`, aucune exécution.
