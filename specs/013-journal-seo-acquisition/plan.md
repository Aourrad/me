# Implementation Plan: Journal et référencement

**Branch**: `013-journal-seo-acquisition` · **Spec**: [spec.md](spec.md) · **Research**: [research.md](research.md) · **Contrat**: [contracts/articles.md](contracts/articles.md)

## Technical Context
Nuxt 4, Vue 3, TypeScript strict, Laravel 12, Filament 3. Vitest, Playwright, PHPUnit. **Aucune dépendance**, une migration (colonnes).

## Constitution Check
I articles au SSR, un H1, titre et description ✔ · II moteur non touché ✔ · III liens natifs, filtre en liens ✔ · IV `COUNT` inchangé ✔ ·
V `BlockRenderer` inchangé, contrat des deux côtés, repli de développement gardé ✔ · VI paragraphes assainis, adresse de prototype validée, `jsonLd()` ✔

## Fichiers
| US | Fichiers |
|---|---|
| 2 | migration, `Article.php`, `ArticleResource` (Filament et API), `ArticleCardResource.php`, `TransformsBlocks.php`, `ArticleSeeder.php` |
| 1 | `useArticle.ts`, `pages/index.vue`, `SiteFooter.vue` |
| 2, 3 | `pages/articles/index.vue`, `pages/articles/[slug].vue`, `ArticleCard.vue` |

## Risques
| Risque | Réponse |
|---|---|
| Journal vide visible | ni lien ni entrée au plan du site sans article publié ; index vide non indexé |
| Accueil ralenti | appel en parallèle, 1,5 s, mesuré par l'e2e de panne |
| Article publié avant ce lot sans catégorie ni service | reste lisible, renvoie vers `/services` ; l'admin les réclame à la modification |
| Base d'API en retard sur le front | champs nouveaux facultatifs côté garde |
