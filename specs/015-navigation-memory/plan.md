# Implementation Plan: Retour à l'accueil là où on l'a quitté

**Branch**: `015-navigation-memory` · **Spec**: [spec.md](spec.md) · **Research**: [research.md](research.md)

## Technical Context
Nuxt 4 (vue-router, View Transitions déjà actives), Lenis, `sessionStorage`. Vitest, Playwright. **Aucune dépendance**, aucun changement d'API.

## Constitution Check
I liens et textes toujours rendus au serveur ✔ · II `window` lu dans `onMounted` et les gestionnaires seulement, moteur non touché ✔ · III focus rendu, mouvement réduit sans effet ✔ · IV aucune écoute de défilement ajoutée ✔ · V aucun contrat modifié ✔ · VI logique pure testée (Vitest), parcours en Playwright ✔

## Conception
- `utils/homeOrigin.ts` (pur) : lecture validée de l'origine `{ section, ratio, trigger: { sel, n } | null }`.
- `composables/useHomeOrigin.ts` : enregistre au départ (`onBeforeRouteLeave`), restaure au montage, corrige à chaque mesure de la page, s'arrête à la première action.
- `components/ui/BackHome.vue` : le lien commun. `plugins/home-return.client.ts` : pour ce seul trajet, le routeur ne remonte pas en haut (`meta.scrollToTop`).
- Transition : classe `page-vt` posée par le plugin existant, pour ne pas toucher aux fondus du thème et des fiches.
- Brouillon : `useState` rempli au démontage, côté navigateur seulement.

## Fichiers
| US | Fichiers |
|---|---|
| 1 | ceux de la conception, `pages/index.vue`, `PageShell.vue`, `articles/*`, `projets/[slug].vue`, `services/[slug].vue`, `error.vue`, `ProjectCards.vue`, `ProjectDialog.vue` |
| 2 | `main.css`, `page-transition.client.ts` |
| 3 | `ProjectForm.vue` |

## Risques
| Risque | Réponse |
|---|---|
| Hauteur qui change après le montage (épinglage, polices) | correction dans l'observateur existant, avant peinture |
| Section collante : sa position dépend du défilement | mesurer son conteneur |
| Origine utilisée par un autre trajet | demande remise à zéro à la fin de chaque navigation |

Retour arrière : annuler la branche ; aucune donnée persistante.
