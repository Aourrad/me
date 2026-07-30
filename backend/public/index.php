<?php

use Illuminate\Foundation\Application;
use Illuminate\Http\Request;

define('LARAVEL_START', microtime(true));

// Détermine si l'app est en maintenance...
if (file_exists($maintenance = __DIR__.'/../storage/framework/maintenance.php')) {
    require $maintenance;
}

// Autoloader Composer...
require __DIR__.'/../vendor/autoload.php';

// Démarre Laravel et gère la requête...
(require_once __DIR__.'/../bootstrap/app.php')
    ->handleRequest(Request::capture());
