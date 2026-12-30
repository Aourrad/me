<?php

use App\Http\Controllers\Api\ArticleController;
use App\Http\Controllers\Api\CaseStudyController;
use App\Http\Controllers\Api\HomeController;
use App\Http\Controllers\Api\PageController;
use App\Http\Controllers\Api\ProjectRequestController;
use App\Http\Controllers\Api\ServiceController;
use Illuminate\Support\Facades\Route;

/*
 | Contrat d'API consommé par le frontend Nuxt (useArticle / useCmsContent).
 | Toutes les routes sont publiques et en lecture seule, sauf le dépôt d'une demande
 | de projet ; le reste s'écrit dans l'admin Filament (/admin).
 |
 | La home ne passe pas par pages/{slug} (blocs) : elle a son contrat à
 | structure fixe, GET v1/home (shared/homeContent.ts).
 */
Route::prefix('v1')->group(function () {
    Route::get('articles', [ArticleController::class, 'index']);
    Route::get('articles/{article:slug}', [ArticleController::class, 'show']);
    Route::get('case-studies', [CaseStudyController::class, 'index']);
    Route::get('home', [HomeController::class, 'show']);
    Route::get('pages/{page:slug}', [PageController::class, 'show']);
    Route::get('services', [ServiceController::class, 'index']);
    Route::get('project-requests/form', [ProjectRequestController::class, 'form']);
    Route::post('project-requests', [ProjectRequestController::class, 'store'])->middleware('throttle:project-requests');
});
