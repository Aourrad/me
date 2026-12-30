<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreProjectRequest;
use App\Jobs\SendProjectRequestMails;
use App\Models\ProjectRequest;
use App\Models\ProjectRequestOption;
use Illuminate\Http\JsonResponse;

/** Contrat : specs/011-project-request-management/contracts/project-requests-api.md. */
class ProjectRequestController extends Controller
{
    /** Personne ne remplit trois étapes en moins de temps. */
    private const MIN_ELAPSED_MS = 3000;

    public function form(): JsonResponse
    {
        $options = ProjectRequestOption::active()->get(['kind', 'slug', 'label'])->groupBy('kind')
            ->map(fn ($items) => $items->map->only(['slug', 'label'])->values());

        return response()->json([
            'open' => $this->isOpen(),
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
        abort_unless($this->isOpen(), 503, 'Le formulaire est fermé.');

        if ($request->filled('website') || $request->integer('elapsed_ms') < self::MIN_ELAPSED_MS) {
            return response()->json(['reference' => ProjectRequest::newReference()], 201);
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

    private function isOpen(): bool
    {
        return ! app()->isProduction() || $this->legal() !== null;
    }

    private function legal(): ?array
    {
        $legal = array_map(fn ($value) => trim((string) $value) ?: null, config('contact.legal'));

        return in_array(null, array_diff_key($legal, ['vat' => null]), true) ? null : $legal;
    }
}
