# Revue de code (`/code-review` medium, main...HEAD), 2026-12-24

| Constat | Sévérité | Décision |
|---|---|---|
| `app/utils/motion.ts` : un palier sans effet fixait `max` et le réseau neuronal n'était plus jamais coupable | important | Corrigé (T045) : `lite` coupe le réseau |
| `SiteFooter.vue` : pied de page invisible si le JavaScript ne démarre pas | mineur | Corrigé (T046) : réapparaît après 4 s |
| `app/app.vue` : position de défilement au changement de préférence (non vérifié par la revue) | — | Pas un défaut : test e2e ajouté (T047) |

Écartés par la revue elle-même : `pending` périmé après glissement de la barre ; titres non recoupés à l'élargissement.
