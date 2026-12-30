# Implementation Plan: Intelligence artificielle et création

**Branch**: `010-ai-creative-services` · **Spec**: [spec.md](spec.md) · **Research**: [research.md](research.md)

## Technical Context
Nuxt 4, Vue 3, TypeScript strict, Laravel 12, Filament 3. Vitest, Playwright, PHPUnit. **Aucune dépendance, aucune migration.**

## Constitution Check
I textes au SSR, un seul H1 ✔ · II moteur et storyline non touchés ✔ · III clavier, mouvement réduit, sans script ✔ · IV `COUNT` et nœuds
inchangés ✔ · V champs facultatifs, garde et règles miroir, repli ✔ · VI texte interpolé ✔

## Fichiers
| US | Fichiers |
|---|---|
| Contrat | `shared/homeContent.ts`, fixtures et copies, `useHomeContent.ts`, `HomeContentRules.php`, `HomeContent.php` (Filament), `ImportContent.php` |
| 1 | `AiOrchestra.vue`, `pages/index.vue` |
| 2 | `SourcedAnswer.vue`, `pages/intelligence-artificielle.vue`, `sitemap.xml.ts`, `pages/services/index.vue` |

## Risques
| Risque | Réponse |
|---|---|
| Scène trop haute avec exemple, intérêt et liens | schéma retiré de la scène ; test « tient à l'écran » étendu aux six univers |
| Ancien contenu en base | variantes de fixtures sans exemple et sans `iaPage` ; `content:import --replace=ia` |
| Promesse commerciale | aucun chiffre, « Exemple » affiché, relecture humaine et droits d'utilisation sur la page |
