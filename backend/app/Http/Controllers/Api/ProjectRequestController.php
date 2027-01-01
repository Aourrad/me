<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreProjectRequest;
use App\Jobs\SendProjectRequestMails;
use App\Models\ProjectRequest;
use App\Models\ProjectRequestOption;
use App\Support\Turnstile;
use Illuminate\Contracts\Cache\LockTimeoutException;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Cache;

/** Contrat : specs/011-project-request-management/contracts/project-requests-api.md, complété par specs/014-contact-resilience. */
class ProjectRequestController extends Controller
{
    public function form(): JsonResponse
    {
        $options = ProjectRequestOption::active()->get(['kind', 'slug', 'label'])->groupBy('kind')
            ->map(fn ($items) => $items->map->only(['slug', 'label'])->values());

        return response()->json([
            'open' => $this->isOpen(),
            'protection' => Turnstile::enabled() ? 'turnstile' : null,
            'retentionMonths' => config('contact.retention_months'),
            'legal' => $this->legal(),
            'limits' => ProjectRequest::LIMITS,
            'types' => $options['type'] ?? [],
            'stages' => $options['stage'] ?? [],
            'budgets' => $options['budget'] ?? [],
        ]);
    }

    public function store(StoreProjectRequest $request): JsonResponse
    {
        // Deux envois de la même demande partagent un jeton à usage unique : le second attend le résultat du premier.
        try {
            return Cache::lock('project-request:'.$request->validated('submission_id'), 30)->block(10, fn () => $this->record($request));
        } catch (LockTimeoutException) {
            abort(503, 'Cette demande est encore en cours d’enregistrement.');
        }
    }

    private function record(StoreProjectRequest $request): JsonResponse
    {
        // Déjà enregistrée (réponse perdue, double envoi) : ni le jeton, à usage unique, ni la fermeture du formulaire n'y changent rien.
        $known = fn () => ProjectRequest::firstWhere('submission_id', $request->validated('submission_id'));
        if ($record = $known()) {
            return response()->json(['reference' => $record->reference]);
        }

        abort_unless($this->isOpen(), 503, 'Le formulaire est fermé.');

        // Une extension du navigateur peut remplir le champ piège : le refus se dit, jamais de fausse référence.
        if ($request->filled('website')) {
            return $this->refuse(422, 'blocked', 'La demande n’a pas été enregistrée : la protection contre les robots l’a bloquée.');
        }

        if (Turnstile::enabled() && ! ($verified = Turnstile::verify((string) $request->validated('verification')))) {
            return match (true) {
                (bool) $record = $known() => response()->json(['reference' => $record->reference]),
                $verified === false => $this->refuse(422, 'verification', 'La vérification anti-robots a expiré ou a échoué.'),
                default => $this->refuse(503, 'verification-unavailable', 'La vérification anti-robots est indisponible.'),
            };
        }

        $record = ProjectRequest::createOrFirst(
            ['submission_id' => $request->validated('submission_id')],
            [...$request->attributesToStore(), 'reference' => ProjectRequest::newReference()],
        );

        if ($record->wasRecentlyCreated) {
            // La demande est enregistrée : une file indisponible ne doit pas la faire paraître perdue.
            rescue(fn () => SendProjectRequestMails::dispatch($record));
        }

        return response()->json(['reference' => $record->reference], $record->wasRecentlyCreated ? 201 : 200);
    }

    private function refuse(int $status, string $code, string $message): JsonResponse
    {
        return response()->json(['message' => $message, 'code' => $code], $status);
    }

    private function isOpen(): bool
    {
        return (! app()->isProduction() || $this->legal() !== null) && ! Turnstile::misconfiguration();
    }

    private function legal(): ?array
    {
        $legal = array_map(fn ($value) => trim((string) $value) ?: null, config('contact.legal'));

        return in_array(null, array_diff_key($legal, ['vat' => null]), true) ? null : $legal;
    }
}
