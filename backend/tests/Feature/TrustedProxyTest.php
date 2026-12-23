<?php

namespace Tests\Feature;

use Illuminate\Support\Facades\Route;
use Tests\TestCase;

class TrustedProxyTest extends TestCase
{
    public function test_only_the_address_and_scheme_forwarded_by_the_proxy_are_trusted(): void
    {
        Route::get('/_proxy', fn () => [request()->ip(), request()->getScheme(), request()->getHost()]);

        // Le client forge 1.1.1.1 ; l'edge ajoute à droite l'adresse réelle.
        $this->withServerVariables(['REMOTE_ADDR' => '172.18.0.5'])
            ->get('/_proxy', [
                'X-Forwarded-For' => '1.1.1.1, 203.0.113.7',
                'X-Forwarded-Proto' => 'https',
                'X-Forwarded-Host' => 'evil.test',
            ])
            ->assertExactJson(['203.0.113.7', 'https', 'localhost']);
    }
}
