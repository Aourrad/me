# Implementation Plan: Démarrage de la scène 3D

**Branch**: `016-scene-startup` · **Spec**: [spec.md](spec.md) · **Research**: [research.md](research.md)

## Technical Context
Nuxt 4, Three r0.171 chargé à la demande. Vitest, Playwright. **Aucune dépendance**, aucun contrat modifié, pas de données.

## Constitution Check
I texte inchangé dans le DOM ✔ · II moteur pur : un rappel `onReady` en option, `dispose()` conservé ✔ · III mouvement réduit sans motif, motif caché aux lecteurs d'écran ✔ · IV aucune écoute de défilement, `COUNT` inchangé, repli FPS intact ✔ · V aucun contrat ✔ · VI parcours en Playwright, mesures avant/après ✔

## Conception
- `useExperience.ts` : `onReady` appelé une fois, après le premier rendu.
- `ExperienceCanvas.vue` : attente, seuil de 150 ms, limite de 3 s, erreurs ; repères `performance.mark` `scene-module`, `scene-context`, `scene-frame`.
- `SectionBlock.vue` : voile local du titre et de l'accroche.

## Fichiers
| US | Fichiers |
|---|---|
| 1, 2 | `app/composables/useExperience.ts`, `app/components/experience/ExperienceCanvas.vue`, `e2e/loader.spec.ts` |
| 3 | `app/components/experience/SectionBlock.vue` |

## Risques
| Risque | Réponse |
|---|---|
| Motif saccadé pendant la compilation | animation composée par le navigateur, hors du fil principal |
| Voile qui forme un bloc visible | plus léger que celui du chapô, bords flous, largeur du texte |

Retour arrière : annuler la branche.
