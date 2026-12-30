# Revue de sécurité — 2026-12-30 (agent `security-reviewer`, lecture seule)

Aucun constat critique, élevé ou moyen.

| Gravité | Constat | Suite |
|---|---|---|
| Faible | En panne, une fiche d'origine dépubliée réapparaît depuis la copie embarquée | Accepté (research R5) ; retrait durable décrit dans le README |
| Faible | Slug non encodé dans le plan du site | Corrigé (T010) |
| Information | Le texte des brouillons est lisible dans le dépôt | Rien de confidentiel |
| Alerte automatique | JSON-LD des fiches sans échappement explicite de `<` | Corrigé (T010) : `jsonLd()` partagé, test avec un texte hostile |

Non vérifié : `npm audit`, `composer audit`.
