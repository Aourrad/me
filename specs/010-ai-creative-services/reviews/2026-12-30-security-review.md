# Revue de sécurité — 2026-12-30 (agent `security-reviewer`, lecture seule)

Aucun constat critique, élevé ou moyen ; aucun introduit par la branche.

| Gravité | Constat | Suite |
|---|---|---|
| Faible (antérieur) | JSON-LD des articles sans échappement explicite de `<` | Corrigé (T009) : `jsonLd()`, test avec un texte hostile |
| Information (antérieur) | Sans `site.url`, le plan du site suit l'en-tête `Host` | Accepté : renseigner `site.url` en production |

Non vérifié : `npm audit`, `composer audit`, configuration déployée.
