<?php

// « ?: » : compose transmet une chaîne vide si la variable manque.
return [
    'retention_months' => max(0, (int) env('CONTACT_RETENTION_MONTHS')) ?: 12,

    // Sans hôte ni expéditeur, aucun e-mail ne part et l'admin l'indique.
    'mail_enabled' => env('MAIL_HOST') && env('MAIL_FROM_ADDRESS'),
    'notify_to' => trim((string) env('CONTACT_NOTIFY_TO')) ?: (trim((string) env('ADMIN_EMAIL')) ?: 'admin@epure.studio'),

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
