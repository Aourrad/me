<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Page;
use Illuminate\Http\JsonResponse;

class HomeController extends Controller
{
    /**
     * Contenu de la home (structure fixe, contrat shared/homeContent.ts).
     * Pas de cache : avec CACHE_STORE=database il lirait lui aussi une ligne en base.
     */
    public function show(): JsonResponse
    {
        $sections = Page::where('slug', 'home')->first()?->sections;

        abort_if(empty($sections), 404);

        return response()->json($sections);
    }
}
