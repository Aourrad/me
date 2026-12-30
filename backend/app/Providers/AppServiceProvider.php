<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;
use Symfony\Component\HttpFoundation\IpUtils;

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

        RateLimiter::for('project-requests', function (Request $request) {
            // IPv6 : un abonné dispose d'un /64 entier.
            $ip = (string) $request->ip();
            $ip = str_contains($ip, ':') ? IpUtils::anonymize($ip) : $ip;
            $email = $request->input('email');

            return [
                Limit::perMinute(5)->by("minute|$ip"),
                Limit::perHour(20)->by("hour|$ip"),
                // L'accusé de réception ne doit pas servir à inonder un tiers.
                ...(is_string($email) ? [Limit::perDay(5)->by('email|'.mb_strtolower(trim($email)))] : []),
            ];
        });
    }
}
