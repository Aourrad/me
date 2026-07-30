<?php

use App\Http\Controllers\Api\ArticleController;
use App\Http\Controllers\Api\PageController;
use Illuminate\Support\Facades\Route;

/*
 | Contrat d'API consommé par le frontend Nuxt (useArticle / useCmsContent).
 | Toutes les routes sont publiques et en lecture seule ; l'écriture passe par
 | l'admin Filament (/admin).
 */
Route::prefix('v1')->group(function () {
    Route::get('articles', [ArticleController::class, 'index']);
    Route::get('articles/{article:slug}', [ArticleController::class, 'show']);
    Route::get('pages/{page:slug}', [PageController::class, 'show']);
});
