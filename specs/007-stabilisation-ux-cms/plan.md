# Implementation Plan: Stabilisation

**Branch**: `007-stabilisation-ux-cms` · **Spec**: [spec.md](spec.md) · **Research**: [research.md](research.md)

## Technical Context
Nuxt 4, Vue 3, TypeScript strict, Laravel 12, Filament 3, PostgreSQL. Vitest, Playwright, PHPUnit. Aucune
dépendance ajoutée. Une migration additive (l'entrypoint applique les migrations au démarrage).

## Constitution Check
I texte au SSR ✔ · II moteur inchangé ✔ · III clavier, focus, mouvement réduit testés ✔ · IV `COUNT` inchangé ✔
· V contrat public de la home inchangé ✔ · VI test avant correction ✔

## Fichiers
| US | Fichiers |
|---|---|
| 1 | `app/utils/method.ts` (nouveau), `MethodSection.vue`, `test/method.spec.ts`, `e2e/scenes.spec.ts` |
| 2 | `StackList.vue`, `app/utils/stack.ts`, `test/stack.spec.ts`, `e2e/scenes.spec.ts` |
| 3 | `useArticle.ts`, `pages/articles/*.vue`, `error.vue`, `useCmsContent.ts` (supprimé), `e2e/journal.spec.ts` |
| 4 | `SectionBlock.vue`, `pages/index.vue`, `e2e/seo.spec.ts` |
| 5 | `pages/index.vue`, `e2e/scenes.spec.ts` |
| 6 | `SectionBlock.vue`, `pages/index.vue`, `main.css` |
| 7 | migration, `ContentRevision`, `HomeContent.php`, commande `content:import`, `DatabaseSeeder.php`, tests PHPUnit, `backend/README.md` |

Contrats : [articles](contracts/articles.md), [import de contenu](contracts/content-import.md).
Données : [data-model.md](data-model.md). Vérification : [quickstart.md](quickstart.md).

## Ordre
US1, US2, US3, US4, US5, US6, US7 : un commit par US. US7 est indépendante et peut être reportée sans bloquer
les autres.
