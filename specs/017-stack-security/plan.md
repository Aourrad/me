# Implementation Plan: Outils et sécurité expliqués à tous

**Branch**: `017-stack-security` · **Spec**: [spec.md](spec.md) · **Research**: [research.md](research.md) · **Données**: [data-model.md](data-model.md) · **Contrat**: [contracts/services.md](contracts/services.md)

## Technical Context
Nuxt 4, Laravel 12, Filament 3, MySQL. Vitest, PHPUnit, Playwright. **Aucune dépendance.**

## Constitution Check
I texte rendu au serveur ✔ · II moteur non touché ✔ · III boutons et état annoncés conservés ✔ · IV aucun coût d'animation ✔ · V contrat changé des deux côtés, copies identiques, aucun `v-html` ✔ · VI tests des trois suites ✔

## Conception
- Contenu : `home-content.json` (bloc `stack`) et `services*.json`, copies `shared/` et `backend/database/data/` identiques.
- `shared/services.ts` : type, contrôle et libellés des mentions.
- Laravel : migration additive, modèle, formulaire Filament, `content:import`.
- Page : partie `#protection` de la prestation ; lien depuis la section Stack.

## Fichiers
| US | Fichiers |
|---|---|
| 1 | `shared/home-content.json`, `app/utils/stack.ts`, `app/pages/index.vue` |
| 2 | `shared/services.ts`, `shared/services.json`, `app/pages/services/[slug].vue`, `app/assets/css/fiche.css` |
| 3 | `backend/` : migration, `Service.php`, `ServiceResource.php`, `ImportContent.php` |

## Risques
| Risque | Réponse |
|---|---|
| L'ancienne migration insère toutes les clés du JSON | elle ignore `protection`, posée par la nouvelle |
| Affirmation non confirmée mise en ligne | texte neutre et point ouvert dans `docs/delivery/BLOCKERS.md` |

Retour arrière : annuler la branche ; la colonne peut rester, elle est ignorée.
