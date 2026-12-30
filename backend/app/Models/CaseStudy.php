<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

/** Étude de cas présentée sur /projets/{slug}. */
class CaseStudy extends Model
{
    /** Champs publics : contrat de shared/caseStudies.ts. */
    public const PUBLIC = [
        'slug', 'name', 'title', 'lead', 'description', 'context', 'problem', 'audience', 'role', 'solution', 'results',
        'constraints', 'architecture', 'decisions', 'tools', 'difficulties', 'lessons', 'next', 'services',
    ];

    protected $fillable = [...self::PUBLIC, 'position', 'is_published'];

    protected $casts = [
        'constraints' => 'array', 'decisions' => 'array', 'tools' => 'array', 'difficulties' => 'array',
        'results' => 'array', 'services' => 'array', 'is_published' => 'boolean',
    ];

    public function scopePublished(Builder $query): Builder
    {
        return $query->where('is_published', true)->orderBy('position')->orderBy('id');
    }
}
