<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\CaseStudy;

class CaseStudyController extends Controller
{
    /** Études publiées complètes : l'accueil, les pages et le plan du site lisent la même réponse. */
    public function index()
    {
        return CaseStudy::published()->get(CaseStudy::PUBLIC);
    }
}
