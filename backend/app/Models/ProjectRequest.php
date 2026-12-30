<?php

namespace App\Models;

use App\Enums\ProjectRequestStatus;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\MassPrunable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\DB;

/** Demande déposée sur /contact. `updated_at` = dernière activité (sert à la purge). */
class ProjectRequest extends Model
{
    use MassPrunable;

    /** Bornes publiées au navigateur (GET project-requests/form) et vérifiées par le serveur. */
    public const LIMITS = [
        'name' => 120, 'email' => 254, 'phone' => 30, 'company' => 160,
        'description' => 5000, 'objectives' => 2000, 'desired_features' => 3000, 'existing_url' => 500,
        'desired_deadline' => 120, 'availability' => 200,
    ];

    public const CUSTOMER_TYPES = ['individual' => 'Particulier', 'professional' => 'Professionnel'];

    public const CONTACTS = ['email' => 'E-mail', 'phone' => 'Téléphone', 'video' => 'Visioconférence'];

    public const NEEDS = ['yes' => 'Oui', 'no' => 'Non', 'unknown' => 'Ne sait pas encore'];

    /** Les dates sont en UTC dans la base ; l'admin et l'export parlent à l'heure de Paris. */
    public const TIMEZONE = 'Europe/Paris';

    protected $guarded = ['id'];

    protected $attributes = ['status' => 'new'];

    protected $casts = [
        'project_types' => 'array',
        'status' => ProjectRequestStatus::class,
        'notified_at' => 'datetime',
        'acknowledged_at' => 'datetime',
    ];

    public function events(): HasMany
    {
        return $this->hasMany(ProjectRequestEvent::class)->latest('id');
    }

    /** Référence lisible au téléphone : ni 0/O, ni 1/I/L. */
    public static function newReference(): string
    {
        $alphabet = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

        return 'P-'.implode('', array_map(fn () => $alphabet[random_int(0, strlen($alphabet) - 1)], range(1, 8)));
    }

    public function changeStatus(ProjectRequestStatus $to): void
    {
        DB::transaction(function () use ($to) {
            $from = static::lockForUpdate()->findOrFail($this->id)->status;
            if ($from === $to) {
                return;
            }
            $this->events()->create(['type' => 'status', 'from_status' => $from, 'to_status' => $to, 'user_id' => auth()->id()]);
            $this->update(['status' => $to]);
        });
    }

    public function addNote(string $note): void
    {
        DB::transaction(function () use ($note) {
            $this->events()->create(['type' => 'note', 'note' => $note, 'user_id' => auth()->id()]);
            $this->touch();
        });
    }

    public function mailState(): string
    {
        return match (true) {
            $this->notified_at && $this->acknowledged_at => 'Envoyés',
            (bool) $this->mail_error => 'Non envoyés : '.$this->mail_error,
            default => 'En attente',
        };
    }

    public function prunable(): Builder
    {
        // Archiver une demande acceptée la range, sans mettre fin à la relation client.
        return static::where('updated_at', '<', now()->subMonths(config('contact.retention_months')))
            ->whereNotIn('status', ProjectRequestStatus::WON)
            ->whereNot(fn ($q) => $q->where('status', ProjectRequestStatus::Archived)
                ->whereHas('events', fn ($e) => $e->whereIn('to_status', ProjectRequestStatus::WON)));
    }
}
