<?php

namespace App\Models;

use App\Enums\ProjectRequestStatus;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Historique et notes internes ; jamais modifié ensuite. */
class ProjectRequestEvent extends Model
{
    public const UPDATED_AT = null;

    protected $fillable = ['project_request_id', 'user_id', 'type', 'from_status', 'to_status', 'note'];

    protected $casts = ['from_status' => ProjectRequestStatus::class, 'to_status' => ProjectRequestStatus::class];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function summary(): string
    {
        return match ($this->type) {
            'status' => "{$this->from_status?->getLabel()} → {$this->to_status?->getLabel()}",
            'export' => 'Export CSV',
            default => (string) $this->note,
        };
    }
}
