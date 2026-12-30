<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Service;

class ServiceController extends Controller
{
    /** Fiches publiées complètes : l'accueil, la liste, les fiches et le plan du site lisent la même réponse. */
    public function index()
    {
        return Service::published()->get(Service::PUBLIC);
    }
}
