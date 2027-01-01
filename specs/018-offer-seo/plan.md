# Implementation Plan: Offre grand public et référencement

**Branch**: `018-offer-seo` · **Spec**: [spec.md](spec.md) · **Research**: [research.md](research.md) · **Données**: [data-model.md](data-model.md)

## Technical Context
Nuxt 4, Laravel 12. Vitest, PHPUnit, Playwright. **Aucune dépendance, aucune migration, aucun contrat modifié.**

## Constitution Check
I texte rendu au serveur ✔ · II moteur non touché ✔ · III structure des titres inchangée ✔ · IV aucun script ajouté ✔ · V copies `shared/` et `backend/` identiques, HTML des articles assaini par l'API ✔ · VI tests des trois suites ✔

## Conception
- Référencement : `app/utils/profile.ts` (`seoTitle`, `seoDescription`).
- Premier écran : bloc `hero` (`lead`, `mark`) de `home-content.json`. Base existante : `content:import --replace=hero`, déjà simulé et restaurable.
- Prestations : `services-drafts.json`, utilisé à l'installation seulement.
- Articles : `articles-drafts.json`, chargé par `ArticleDraftSeeder`, jamais appelé par `DatabaseSeeder`.

## Fichiers
| US | Fichiers |
|---|---|
| 1 | `app/utils/profile.ts`, `shared/home-content.json` et copie, `e2e/home.spec.ts`, `docs/product/editorial-strategy.md` |
| 2 | `backend/database/data/services-drafts.json` |
| 3 | `backend/database/data/articles-drafts.json`, `backend/database/seeders/ArticleDraftSeeder.php`, `backend/tests/Feature/ArticleTest.php` |

## Risques
| Risque | Réponse |
|---|---|
| Baisse sur les recherches techniques | métier exact conservé dans les données structurées, le parcours et les études de cas |
| Article publié sans relecture | statut brouillon, sans date ; point ouvert dans `docs/delivery/BLOCKERS.md` |

Retour arrière : annuler la branche ; les brouillons chargés se suppriment dans l'administration.
