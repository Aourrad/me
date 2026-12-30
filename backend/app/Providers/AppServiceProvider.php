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

        // Sans délai, un SMTP muet ferait tuer la tâche avant qu'elle note l'échec.
        config(['mail.mailers.smtp.timeout' => 15]);

        RateLimiter::for('project-requests', function (Request $request) {
            // IPv6 : un abonné dispose d'un /64 entier.
            $ip = (string) $request->ip();
            $ip = str_contains($ip, ':') ? IpUtils::anonymize($ip) : $ip;

            return [
                Limit::perMinute(5)->by("minute|$ip"),
                Limit::perHour(20)->by("hour|$ip"),
            ];
        });
    }
}
