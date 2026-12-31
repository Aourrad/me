# Implementation Plan: Demandes fiables, antispam et disponibilité du CMS

**Branch**: `014-contact-resilience` · **Spec**: [spec.md](spec.md) · **Research**: [research.md](research.md) · **Contrat**: [contracts/project-requests-api.md](contracts/project-requests-api.md)

## Technical Context
Nuxt 4, Vue 3, TypeScript strict, Laravel 12, Filament 3. Vitest, Playwright, PHPUnit. **Aucune dépendance** (client HTTP de Laravel, script Turnstile chargé à la demande). **Aucune migration** : `submission_id` est déjà unique.

## Constitution Check
I SSR inchangé, 503 rendu au serveur ✔ · II moteur non touché ✔ · III erreurs annoncées, focus, clavier ✔ · IV `COUNT` inchangé ✔ ·
V contrat du formulaire étendu des deux côtés, champ facultatif côté garde ✔ · VI jeton validé au serveur, secret hors bundle, tests des deux côtés ✔

## Fichiers
| US | Fichiers |
|---|---|
| 1 | `ProjectRequestController.php`, `StoreProjectRequest.php`, `ProjectForm.vue` |
| 2 | `app/Support/Turnstile.php`, `config/contact.php`, `ListProjectRequests.php`, `shared/projectRequest.ts`, `TurnstileCheck.vue`, `contact.vue`, `confidentialite.vue`, `nuxt.config.ts`, `docker-compose.prod.yml`, `backend/README.md` |
| 3 | `shared/cmsList.ts`, `server/routes/sitemap.xml.ts`, `server/utils/site.ts`, `pages/services/index.vue` |
| 4 | `app.vue`, `pages/index.vue`, `useHomeContent.ts` |

## Risques
| Risque | Réponse |
|---|---|
| Réglages incomplets : site sans contact | formulaire fermé, e-mail affiché, cause dans l'admin |
| Clé de test en production | traitée comme une configuration invalide |
| Service de vérification lent | 5 s au plus, réponse 503, saisie gardée |
| Prestations invisibles pendant une panne | choix assumé (spec, Clarifications) ; message et contact |
| Ancien front, nouvelle API (ou l'inverse) | `protection` facultatif, `elapsed_ms` ignoré |

Retour arrière : retirer `TURNSTILE_ENABLED` suffit pour la vérification ; aucun schéma à défaire.
