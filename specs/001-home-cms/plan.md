# Implementation Plan: Contenu de la home servi par le CMS (structure fixe)

**Branch**: `001-home-cms` | **Date**: 2026-12-19 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/001-home-cms/spec.md` · Design : [docs/designs/home-cms.md](../../docs/designs/home-cms.md)

## Summary

La home lit son contenu (à propos, projets, méthode, IA, stack, colophon) depuis `GET /api/v1/home`
(Laravel 12 + Filament 3.3), validé par une garde TS pure partagée (`shared/homeContent.ts`).
Échec, contenu invalide ou plus de 1500 ms : repli global sur `shared/home-content.json`,
indicateur `cms|fallback|static`. Structure, `profile` et SEO restent dans le code. Un jeu de
règles Laravel unique (`HomeContentRules`) et une liste de variantes invalides partagée alignent
Filament et le front. CI GitHub Actions avec Playwright en dernière version.

## Technical Context

**Language/Version**: TypeScript 5.6 (Nuxt 4.2, Vue 3.5) ; PHP 8.4 (Laravel 12, Filament 3.3, openspout 5 par alias Composer, voir research R9)

**Primary Dependencies**: Nuxt (`useAsyncData`, `$fetch`/ofetch), Filament Forms (Tabs, Repeater), PHPUnit 11 ; `@playwright/test` mis à jour en `latest` (1.66.1 au 2026-12-19, FR-017). T035 : `filament/spatie-laravel-media-library-plugin` (déjà utilisé par `ArticleResource`, jamais déclaré) et alias `openspout/openspout` ; aucune autre nouvelle dépendance runtime.

**Storage**: table `pages` existante, nouvelle colonne JSON nullable `sections` (ligne `slug = home`)

**Testing**: Vitest 2 (front), PHPUnit 11 + tests Livewire de Filament (back), Playwright (e2e sans backend)

**Target Platform**: SSR Node (conteneur `web`) + PHP-FPM (`api`) derrière l'edge, `docker-compose.prod.yml`

**Project Type**: application web (front Nuxt à la racine + `backend/` Laravel)

**Performance Goals**: appel SSR interne attendu en dizaines de ms ; délai max ajouté 1500 ms en panne

**Constraints**: SSR avec texte dans le DOM (principe I) ; aucun `v-html` ; aucun cache ; pas de PHP/composer ni de Docker actifs sur le poste au 2026-12-19 → les tests backend tournent en CI (voir research R6)

**Scale/Scope**: une page, un éditeur, trafic d'un portfolio

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principe | Vérification | Statut |
| --- | --- | --- |
| I. SSR et contenu dans le DOM | contenu chargé par `useAsyncData` au SSR, textes rendus dans le HTML ; SEO depuis `profile` (repli code) | ✅ |
| II. WebGL isolé | aucun changement à `useExperience`, `storyline.ts`, imports client-only | ✅ |
| III. Accessibilité | colophon en texte + lien focusable ; chemin reduced-motion inchangé (e2e existant) | ✅ |
| IV. Performance | `COUNT` et nœuds inchangés ; aucun listener de scroll ajouté | ✅ |
| V. Contenu CMS (1.1.0) | page à structure fixe : contrat par section, garde dans `shared/`, fixtures valides et invalides testées des deux côtés, repli sans backend | ✅ |
| VI. Tests et sécurité | Vitest + PHPUnit + Playwright ; validation aux frontières (garde + `HomeContentRules`) ; liens filtrés ; interpolation seule | ✅ |
| Contraintes DA | colophon sans border-radius, tokens CSS seulement | ✅ |
| Flux | branche `001-home-cms`, fusion `--no-ff` après vérifs vertes | ✅ |

Re-check post-design : ✅ inchangé (aucune dérogation, Complexity Tracking vide).

## Project Structure

### Documentation (this feature)

```text
specs/001-home-cms/
├── plan.md · research.md · data-model.md · quickstart.md
├── contracts/home-api.md
├── checklists/requirements.md
├── reviews/            # traces de revue (brainstorm, design)
└── tasks.md            # /speckit-tasks
```

### Source Code (repository root)

```text
shared/
├── homeContent.ts                  # type HomeContent + isHomeContent (pure)
├── home-content.json               # contenu embarqué = fixture valide (source)
└── home-content.invalid.json       # variantes invalides { name, patch } (source)
app/
├── composables/useHomeContent.ts   # useAsyncData('home') + fetchHome (règle de base, repli)
├── pages/index.vue                 # tableaux en dur → content.<section>
├── components/home/MethodSection.vue        # HUD dérivé de steps[i].b
├── components/experience/SiteFooter.vue     # colophon + data-source
└── utils/profile.ts                # + repo
test/
├── homeContent.spec.ts             # garde : fixture acceptée, variantes rejetées, copies égales
└── useHomeContent.spec.ts          # fetchHome : static / cms SSR / cms client relatif / fallback
e2e/home.spec.ts                    # + data-source="static", ids et ordre des sections
backend/
├── database/migrations/2026_12_19_000001_add_sections_to_pages_table.php
├── database/data/home-content.json · home-content.invalid.json   # copies
├── database/seeders/HomeContentSeeder.php · PageSeeder.php (slug exemple) · DatabaseSeeder.php
├── app/Models/Page.php             # fillable + cast sections
├── app/Support/HomeContentRules.php
├── app/Http/Controllers/Api/HomeController.php
├── routes/api.php                  # GET v1/home
├── app/Filament/Pages/HomeContent.php (+ vue)
├── app/Filament/Resources/PageResource.php   # exclut slug home
├── phpunit.xml · tests/TestCase.php · tests/Feature/{HomeApiTest,HomeContentRulesTest,HomeContentPageTest}.php
.github/workflows/ci.yml
README.md                            # renvoi vers shared/homeContent.ts
```

**Structure Decision**: structure existante (front Nuxt à la racine, `backend/` Laravel), sans nouveau dossier de premier niveau sauf `.github/`.

## Complexity Tracking

Aucune violation.
