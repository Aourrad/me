# Research — 001-home-cms

## R1. Nouvel essai et délai de `$fetch` (ofetch)
- **Decision** : `$fetch(url, { signal: AbortSignal.timeout(1500), retry: 0 })` (T036 : le `timeout` d'ofetch s'arrête aux en-têtes, pas au corps).
- **Rationale** : ofetch refait 1 essai par défaut sur les GET, ce qui doublerait le délai en panne. Le signal lève une `TimeoutError`, classée `timeout`.
- **Alternatives** : laisser le défaut (jusqu'à 3 s en panne), rejeté.

## R2. Règle de base (`static` vs même origine)
- **Decision** : nouvelle clé publique `runtimeConfig.public.cmsEnabled` (booléen, `NUXT_PUBLIC_CMS_ENABLED`, défaut `false`). `false` → `static`, aucun appel. `true` → SSR : `apiInternalBase || public.apiBase` ; client : `public.apiBase`, vide = chemin relatif `/api/v1/home`. Base et drapeau lus dans le setup (contexte Nuxt synchrone), comme `resolveApiBase`.
- **Rationale** : au client, `apiInternalBase` n'existe pas et `public.apiBase=""` signifie « même origine » en prod : une chaîne vide ne peut pas dire à la fois « pas de backend » et « même origine ». Un drapeau explicite lève l'ambiguïté. `docker-compose.yml` et `docker-compose.prod.yml` reçoivent `NUXT_PUBLIC_CMS_ENABLED: "true"` ; dev local et CI restent `static`.
- **Alternatives** : `getCachedData` pour réutiliser le payload SSR (ne couvre pas un premier accès client, comportement par défaut non vérifié) ; `NUXT_PUBLIC_API_BASE=${APP_URL}` en prod (couple le front à l'URL publique). Rejetés.

## R3. Garde TS sans dépendance
- **Decision** : fonction pure `isHomeContent` avec petites aides (`str(min,max)`, `list(min,max)`, `lien`, `chemin`, unicité de `k`).
- **Rationale** : constitution (aucune dépendance pour quelques lignes), contrat stable.
- **Alternatives** : zod/valibot, rejetés (dépendance).

## R4. Format des variantes invalides
- **Decision** : `home-content.invalid.json` = tableau `{ name, path, value }` appliqué à une copie de la fixture valide (`value: "__delete__"` supprime la clé).
- **Rationale** : une seule fixture complète, variantes courtes, même lecture en TS et en PHP.
- **Alternatives** : un fichier complet par variante, rejeté (volumineux, divergences).

## R5. Formulaire Filament et normalisation
- **Decision** : page Filament personnalisée (`Filament\Pages\Page` + `InteractsWithForms`) avec `Tabs`, `Repeater` (`minItems`/`maxItems`, `reorderable` selon la section, étapes `addable(false)->deletable(false)` à 3 éléments), règles de `HomeContentRules` via `->rules()`. À l'enregistrement : `array_values` récursif sur les listes, suppression des clés `null`/`''` optionnelles, puis `Validator::make($data, HomeContentRules::rules())->validate()` avant écriture.
- **Rationale** : le Repeater indexe par UUID ; la validation serveur finale garantit la forme même si un champ échappe aux règles du formulaire.
- **Alternatives** : Resource Filament sur `Page`, rejeté (liste/suppression inutiles).

## R6. Exécution des tests backend
- **Decision** : PHPUnit tourne en CI (`shivammathur/setup-php` PHP 8.4 depuis T035, SQLite mémoire). Localement : `make shell` puis `php artisan test` quand Docker tourne.
- **Rationale** : ni PHP, ni composer, ni démon Docker disponibles sur le poste au 2026-12-19.
- **Alternatives** : installer PHP via Homebrew, hors périmètre.

## R7. Playwright en dernière version
- **Decision** : `npm i -D @playwright/test@latest` (1.66.1) ; CI : `npx playwright install --with-deps chromium` puis `npm run test:e2e`.
- **Rationale** : FR-017. Le `webServer` existant (`npm run dev`) démarre sans backend → chemin `static`.

## R8. Délai et bornes IA
- **Decision** : 1500 ms conservés ; bornes nœuds IA 3..6.
- **Rationale** : mesure impossible sans backend local (R6) ; à revoir via `/speckit-converge` après déploiement. La disposition actuelle d'`AiOrchestra` a 5 nœuds, dans les bornes.

## R9. Versions du backend et avis de sécurité (T035, 2026-12-23)
- **Decision** (utilisateur) : Laravel 12, Filament 3.3, PHP 8.4 et alias Composer `"openspout/openspout": "5.16.2 as 4.33.0"`. Aucun avis ignoré, blocage Composer actif.
- **Rationale** : Composer bloque tout Laravel 11.9+. Filament 3, 4 et 5 exigent tous `openspout ^4.23`, entièrement visé par GHSA-84qc-g7hh-cwgg (déni de service à la lecture de fichiers ODS/XLSX) et sans correctif en 4.x. Le correctif (5.16.1+) exige PHP 8.4.
- **Limite** : Filament 3.3.62 ne déclare pas openspout 5 compatible, et ses exports XLSX échouent avec cette version (PR filamentphp/filament 21525). Le projet n'a ni export ni import : ne pas ajouter d'`ExportAction` tant que l'alias est là.
- **À retirer** : dès qu'une version 3.x de Filament accepte openspout 5, supprimer la ligne `openspout/openspout` de `backend/composer.json` et relancer `composer update`. L'alias fige 5.16.2 : d'ici là, tout nouvel avis openspout demande une mise à jour manuelle.
- **Clos le 2027-01-02** : openspout 4.33.3 corrige les avis en 4.x ; alias supprimé, Filament reprend sa version déclarée.
- **Alternatives** : Filament 4 ou 5, rejetés (même blocage) ; ignorer l'avis, rejeté par l'utilisateur ; attendre la PR 21525, rejeté (backend et CI bloqués).
