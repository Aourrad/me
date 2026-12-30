# Implementation Plan: Demandes de projets

**Branch**: `011-project-request-management` · **Spec**: [spec.md](spec.md) · **Research**: [research.md](research.md)

## Technical Context
Nuxt 4, Vue 3, TypeScript strict, Laravel 12, Filament 3, PostgreSQL (SQLite en test). Vitest, Playwright, PHPUnit.
**Aucune dépendance ajoutée.** Deux migrations additives. Mailpit en développement seulement.

## Constitution Check
I titre, texte et liens au SSR ✔ · II moteur WebGL non touché, aucune lib `window` ✔ · III clavier, focus, erreurs annoncées,
mouvement réduit ✔ · IV `COUNT` inchangé, aucun écouteur de défilement ✔ · V contrat reflété des deux côtés, garde dans
`shared/`, repli sans backend = lien e-mail ✔ · VI validation serveur, aucun secret dans le bundle, tests avant code ✔

## Fichiers
| US | Fichiers |
|---|---|
| Socle | `migrations/2026_12_30_000001_create_project_requests.php`, `…000002_create_jobs_table.php`, `Models/ProjectRequest*.php`, `Enums/ProjectRequestStatus.php`, `config/contact.php` |
| 1 | `Api/ProjectRequestController.php`, `Http/Requests/StoreProjectRequest.php`, `routes/api.php`, `bootstrap/app.php`, `AppServiceProvider.php`, `shared/projectRequest.ts`, `composables/useContactForm.ts`, `components/contact/ProjectForm.vue`, `components/ui/PageShell.vue`, `pages/contact.vue`, `pages/mentions-legales.vue`, `pages/confidentialite.vue`, `SiteFooter.vue`, `sitemap.xml.ts`, `docker/edge/` |
| 2 | `Filament/Resources/ProjectRequestResource.php` et pages, `ProjectRequestOptionResource.php`, `Support/ProjectRequestCsv.php` |
| 3 | `Jobs/SendProjectRequestMails.php`, `docker-compose*.yml` |
| 4 | `Filament/Widgets/ProjectRequest*.php` |
| Exploitation | `routes/console.php` (purge), `Makefile` (sauvegarde), `backend/README.md`, `README.md` |

## Ordre
Commits : socle et API (avec la tâche d’e-mail, que l’API appelle), site, admin (US2 et US4, même test), exploitation. Vérification : [quickstart.md](quickstart.md).

## Sécurité
| Risque | Réponse |
|---|---|
| Spam, saturation | champ piège, durée minimale, limites par IP, corps ≤ 64 Ko |
| E-mail envoyé à un tiers | accusé sans texte saisi, 3 par jour et par adresse, 50 par jour en tout |
| Injection de formules, de HTML | préfixe CSV ; Filament et Vue échappent ; URL `http(s)` seulement |
| Fuite par les journaux | R3 |
| Accès aux demandes | panneau réservé aux adresses `ADMIN_EMAIL(S)` ; aucune lecture par l'API |
