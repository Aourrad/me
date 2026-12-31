<?php

// « ?: » : compose transmet une chaîne vide si la variable manque.
return [
    'retention_months' => max(0, (int) env('CONTACT_RETENTION_MONTHS')) ?: 12,

    // Sans hôte ni expéditeur, aucun e-mail ne part et l'admin l'indique.
    'mail_enabled' => env('MAIL_HOST') && env('MAIL_FROM_ADDRESS'),
    'notify_to' => trim((string) env('CONTACT_NOTIFY_TO')) ?: (trim((string) env('ADMIN_EMAIL')) ?: 'admin@epure.studio'),

    // Vérification anti-robots, facultative (backend/README.md). La clé publique ne sert ici qu'à contrôler les réglages.
    'turnstile' => [
        // Valeur illisible : exigée, plutôt qu'une protection absente sans alerte.
        'enabled' => filter_var(env('TURNSTILE_ENABLED', ''), FILTER_VALIDATE_BOOL, FILTER_NULL_ON_FAILURE) ?? true,
        'site_key' => trim((string) env('TURNSTILE_SITE_KEY')),
        'secret' => trim((string) env('TURNSTILE_SECRET_KEY')),
        'hostnames' => array_values(array_filter(array_map('trim', explode(',', env('TURNSTILE_HOSTNAMES') ?: (string) parse_url((string) env('APP_URL'), PHP_URL_HOST))))),
    ],

    // Identité légale (LCEN). Toutes obligatoires sauf `vat`.
    'legal' => [
        'name' => env('LEGAL_NAME'),
        'status' => env('LEGAL_STATUS'),
        'siret' => env('LEGAL_SIRET'),
        'address' => env('LEGAL_ADDRESS'),
        'phone' => env('LEGAL_PHONE'),
        'vat' => env('LEGAL_VAT'),
        'hostName' => env('LEGAL_HOST_NAME'),
        'hostAddress' => env('LEGAL_HOST_ADDRESS'),
        'hostPhone' => env('LEGAL_HOST_PHONE'),
    ],
];
