<?php

namespace App\Support;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Throwable;

/** Vérification anti-robots Cloudflare. Ni jeton ni secret n'est jamais écrit dans les journaux. */
class Turnstile
{
    public const ACTION = 'project-request';

    private const URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

    private const PROBLEM = 'turnstile.problem';

    public static function enabled(): bool
    {
        return config('contact.turnstile.enabled');
    }

    /** Ce qui empêche la vérification de protéger le formulaire, `null` si tout est en place. */
    public static function misconfiguration(): ?string
    {
        if (! self::enabled()) {
            return null;
        }
        $missing = array_keys(array_filter([
            'TURNSTILE_SITE_KEY' => ! config('contact.turnstile.site_key'),
            'TURNSTILE_SECRET_KEY' => ! config('contact.turnstile.secret'),
            'TURNSTILE_HOSTNAMES' => ! config('contact.turnstile.hostnames'),
        ]));

        return match (true) {
            $missing !== [] => 'Vérification anti-robots incomplète : '.implode(', ', $missing).'.',
            app()->isProduction() && self::isTestKey('site_key') => 'Vérification anti-robots : TURNSTILE_SITE_KEY est une clé de test.',
            app()->isProduction() && self::isTestKey('secret') => 'Vérification anti-robots : TURNSTILE_SECRET_KEY est une clé de test.',
            default => null,
        };
    }

    /** Dernière cause d'indisponibilité, pour l'admin. */
    public static function problem(): ?string
    {
        return self::misconfiguration() ?? (self::enabled() ? Cache::get(self::PROBLEM) : null);
    }

    /** `true` accepté, `false` refusé, `null` impossible à vérifier. */
    public static function verify(string $token): ?bool
    {
        if ($token === '') {
            return false;
        }
        try {
            $result = Http::asJson()->acceptJson()->connectTimeout(3)->timeout(5)
                ->post(self::URL, ['secret' => config('contact.turnstile.secret'), 'response' => $token])->json();
        } catch (Throwable $e) {
            return self::unavailable(class_basename($e));
        }
        if (! is_bool($result['success'] ?? null)) {
            return self::unavailable('réponse illisible');
        }
        if (! $result['success']) {
            $ours = array_diff((array) ($result['error-codes'] ?? []), ['missing-input-response', 'invalid-input-response', 'timeout-or-duplicate']);

            return $ours === [] ? false : self::unavailable(implode(', ', $ours));
        }
        Cache::forget(self::PROBLEM);

        // Les clés de test répondent « example.com » sans action ; elles sont refusées en production.
        return self::isTestKey('secret')
            || (in_array($result['hostname'] ?? null, config('contact.turnstile.hostnames'), true) && ($result['action'] ?? null) === self::ACTION);
    }

    private static function unavailable(string $cause): null
    {
        Log::error('Vérification anti-robots impossible', ['cause' => $cause]);
        Cache::put(self::PROBLEM, "Dernière vérification anti-robots impossible : $cause.", now()->addDay());

        return null;
    }

    private static function isTestKey(string $name): bool
    {
        return preg_match('/^[123]x0{10,}/', (string) config("contact.turnstile.$name")) === 1;
    }
}
