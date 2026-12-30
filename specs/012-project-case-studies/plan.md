# Implementation Plan: Réalisations et études de cas

**Branch**: `012-project-case-studies` · **Spec**: [spec.md](spec.md) · **Research**: [research.md](research.md)

## Technical Context
Nuxt 4, Vue 3, TypeScript strict, Laravel 12, Filament 3. Vitest, Playwright, PHPUnit. **Aucune dépendance**, une migration (table créée).

## Constitution Check
I textes au SSR, un seul H1 ✔ · II moteur, storyline et scènes non touchés ✔ · III liens et titres natifs ✔ · IV `COUNT` inchangé ✔ ·
V contrat gardé des deux côtés, copie testée à l'identique ✔ · VI texte interpolé, jamais `v-html` ; JSON-LD par `jsonLd()` ✔

## Fichiers
| US | Fichiers |
|---|---|
| Contrat | `shared/cmsList.ts`, `shared/caseStudies.ts`, `shared/case-studies.json`, copie et brouillons dans `backend/database/data/` |
| 4 | migration, `CaseStudy.php`, `CaseStudyController.php`, `routes/api.php`, `CaseStudyResource.php` |
| 2, 3 | `useCaseStudies.ts`, `pages/projets/[slug].vue`, `sitemap.xml.ts` |
| 1 | `useCardLink.ts`, `ProjectCards.vue`, `ProjectDialog.vue`, `StudyList.vue`, `pages/index.vue`, `home-content.json`, `ImportContent.php` |

## Risques
| Risque | Réponse |
|---|---|
| Confidentialité de l'employeur | brouillons sans nom, limités aux faits déjà publics ; confirmation à la publication |
| Carte menant à une 404 | lien seulement vers une étude publiée, testé |
| Accueil ralenti par un appel de plus en panne | appels de l'accueil lancés ensemble, mesuré |
| Affirmation invérifiable sur ÉPURE | chaque fait vient du dépôt ; aucun chiffre d'audience ni de résultat commercial |
