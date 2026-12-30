# Implementation Plan: Positionnement commercial et éditorial

**Branch**: `008-commercial-positioning` · **Spec**: [spec.md](spec.md) · **Research**: [research.md](research.md)

## Technical Context
Nuxt 4, Vue 3, TypeScript strict, Laravel 12, Filament 3. Vitest, Playwright, PHPUnit. **Aucune dépendance, aucune migration.**

## Constitution Check
I textes au SSR, un seul H1 ✔ · II moteur et storyline non touchés ✔ · III clavier sur les six sections, mouvement réduit ✔ ·
IV `COUNT` inchangé ✔ · V champs facultatifs, garde et règles miroir, repli ✔ · VI texte interpolé, jamais `v-html` ✔

## Fichiers
| US | Fichiers |
|---|---|
| Contrat | `shared/homeContent.ts`, `shared/home-content*.json` et copies, `useHomeContent.ts`, `HomeContentRules.php`, `HomeContent.php` (Filament), `ImportContent.php` |
| 1, 2, 6 | `pages/index.vue`, `SectionBlock.vue` (accroche) |
| 3, 7 | `pages/parcours.vue` |
| 4 | `QuickView.vue` |
| 5 | `SiteFooter.vue`, `pages/coulisses.vue`, `sitemap.xml.ts` |

## Risques
| Risque | Réponse |
|---|---|
| Hero trop haut sur petit écran | vérification aux 8 tailles, action principale visible sans défiler |
| Menu trop large à 761 px | espacement fluide, mesuré avec une septième entrée de la longueur de « Services » |
| Ancien contenu rejeté | variantes de fixtures « sans hero », « sans footer », « sans parcours » |
| Tests appuyés sur « Stack » dans le menu | réécrits sur le rail, qui garde les six sections |
