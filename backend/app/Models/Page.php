<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\DB;

class Page extends Model
{
    protected $fillable = [
        'slug',
        'title',
        'seo',
        'blocks',
        'sections',
    ];

    protected $casts = [
        'seo' => 'array',
        'blocks' => 'array',
        // Contenu de la home (slug = home) : voir HomeContentRules.
        'sections' => 'array',
        'content_version' => 'integer',
    ];

    public function revisions(): HasMany
    {
        return $this->hasMany(ContentRevision::class);
    }

    /** Seule voie d'écriture de `sections` : la version remplacée est d'abord copiée. */
    public function writeSections(array $sections, string $reason, ?int $userId = null): void
    {
        DB::transaction(function () use ($sections, $reason, $userId) {
            $page = static::lockForUpdate()->findOrFail($this->id);

            if ($page->sections) {
                $page->revisions()->create([
                    'version' => $page->content_version,
                    'sections' => $page->sections,
                    'reason' => $reason,
                    'user_id' => $userId,
                ]);
                $page->content_version++;
            }

            $page->sections = $sections;
            $page->save();
        });

        $this->refresh();
    }

    public function getRouteKeyName(): string
    {
        return 'slug';
    }
}
