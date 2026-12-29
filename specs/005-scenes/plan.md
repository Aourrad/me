# Implementation Plan: Scènes

**Branch**: `005-scenes` · **Spec**: [spec.md](spec.md)

## Technical Context

Nuxt 4, boucle `addScrollScene`, Lenis. Tests Vitest, Playwright, PHPUnit.

## Constitution Check

I texte au SSR ✔ · II moteur inchangé ✔ · III épinglage retiré en mouvement réduit (IA), repli sans
script, contrastes par couleur et non par opacité ✔ · IV une seule boucle de scroll, `COUNT` inchangé ✔ ·
V champ `plain` facultatif, deux côtés ✔ · VI tests avant code ✔

## Décisions

| Sujet | Décision |
|---|---|
| Schéma Méthode | blocs HTML + icônes en ligne (remplace le SVG : lisible, adaptatif) |
| Agrandissement | `transform: scale` piloté par la progression |
| Épinglage IA | prop `pin` de `SectionBlock` ; à partir de 1024×600 et sans mouvement réduit |
| Écrans bas | Méthode dépilée sous 600 px de haut |
| Storyline | grille jusqu'à `s = 4,75`, réseau éteint à 4,85 |
| Outils liés, icônes | table pure `app/utils/stack.ts` (motifs sur le nom) |
| Retrait du panneau Stack | CSS `animation-timeline: view()` en amélioration progressive |
| Menu effacé | `revealed > 0,4` dans `onProgress`, attribut `inert` |

## Project Structure

`app/components/home/{MethodSection,AiOrchestra,StackList}.vue`, `app/components/experience/SectionBlock.vue`,
`app/pages/index.vue`, `app/composables/storyline.ts`, `app/utils/stack.ts`, contrat (`shared/`, `backend/`).
