<?php

namespace App\Providers;

use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        //
    }

    public function boot(): void
    {
        // Pas d'enveloppe { "data": ... } : le JSON matche 1:1 le contrat frontend.
        JsonResource::withoutWrapping();
    }
}
