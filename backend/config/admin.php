<?php

return [
    // Compte créé au seed. « ?: » : compose transmet une chaîne vide si la variable manque.
    'email' => trim((string) env('ADMIN_EMAIL')) ?: 'admin@epure.studio',
    'password' => env('ADMIN_PASSWORD'),
    // Autres comptes autorisés sur /admin, séparés par des virgules.
    'emails' => env('ADMIN_EMAILS', ''),
];
