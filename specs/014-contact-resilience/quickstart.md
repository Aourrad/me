# Essai

1. Front : `npm test`, `npm run build`, `npx playwright test contact services etudes seo-cms`.
2. API : `php artisan test --filter='ProjectRequest'`.
3. À la main, avec les clés de test publiques de Cloudflare : `TURNSTILE_ENABLED=true`, `TURNSTILE_SITE_KEY=1x00000000000000000000AA`, `TURNSTILE_SECRET_KEY=1x0000000000000000000000000000000AA` ; l'envoi aboutit. Secret `2x0000000000000000000000000000000AA` : refus, saisie gardée.
