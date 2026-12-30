<?php

use Illuminate\Database\QueryException;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware) {
        // L'API est stateless (JSON) ; CORS géré via config/cors.php.

        // « * » = le seul voisin immédiat (nginx, non publié en prod). Jamais
        // X-Forwarded-Host, inutile ici (l’edge passe Host) et que le client choisirait sans edge.
        $middleware->trustProxies(at: '*', headers: Request::HEADER_X_FORWARDED_FOR | Request::HEADER_X_FORWARDED_PROTO);
    })
    ->withExceptions(function (Exceptions $exceptions) {
        // Le message d'une QueryException contient les valeurs liées, donc des données personnelles.
        $exceptions->report(function (Throwable $e) {
            for ($cause = $e; $cause; $cause = $cause->getPrevious()) {
                if ($cause instanceof QueryException) {
                    Log::error('Erreur de base de données', [
                        'type' => $cause::class, 'sqlstate' => $cause->getCode(), 'sql' => $cause->getSql(),
                        'at' => $e->getFile().':'.$e->getLine(),
                    ]);

                    return false;
                }
            }
        });
        $exceptions->render(fn (QueryException $e, Request $request) => $request->is('api/v1/project-requests*')
            ? response()->json(['message' => 'Enregistrement impossible pour le moment.'], 503)
            : null);
    })->create();
