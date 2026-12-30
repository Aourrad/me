# Implementation Plan: Services et accompagnement numérique

**Branch**: `009-digital-services` · **Spec**: [spec.md](spec.md) · **Research**: [research.md](research.md)

## Technical Context
Nuxt 4, Vue 3, TypeScript strict, Laravel 12, Filament 3. Vitest, Playwright, PHPUnit. **Aucune dépendance**, une migration (table créée,
rien de modifié).

## Constitution Check
I textes au SSR, un seul H1 par page ✔ · II moteur, storyline et scènes non touchés ✔ · III liens et titres natifs, mouvement réduit ✔ ·
IV `COUNT` inchangé ✔ · V contrat gardé, copie embarquée testée à l'identique ✔ · VI texte interpolé, jamais `v-html` ✔

## Fichiers
| US | Fichiers |
|---|---|
| Contrat | `shared/services.ts`, `shared/services.json`, copie et brouillons dans `backend/database/data/` |
| 3 | migration, `Service.php`, `ServiceController.php`, `routes/api.php`, `ServiceResource.php` (Filament) |
| 2 | `useServices.ts`, `pages/services/index.vue`, `pages/services/[slug].vue`, `sitemap.xml.ts` |
| 1 | `ServicePreview.vue`, `pages/index.vue` (À propos, menu, bouton) |

## Risques
| Risque | Réponse |
|---|---|
| À propos trop haut sur mobile | cinq lignes de lien, vérifié aux 8 tailles |
| Menu trop large à 761 px | déjà mesuré au lot 008 avec « Services » |
| Hero trop haut avec un bouton de plus | action principale visible sans défiler, test existant |
| Textes promettant ce qui n'est pas fait | aucun prix, délai, client ni engagement de disponibilité ; relecture par l'utilisateur |
