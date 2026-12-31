<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

/** Prestation présentée sur /services/{slug}. */
class Service extends Model
{
    /** Champs publics : contrat de shared/services.ts. */
    public const PUBLIC = ['slug', 'name', 'title', 'need', 'lead', 'body', 'offers', 'examples', 'steps', 'costs', 'protection', 'faq', 'description'];

    /** Ce que couvre l'offre pour chaque mesure de protection : clés de SCOPES dans shared/services.ts. */
    public const SCOPES = ['inclus' => 'Inclus', 'option' => 'En option', 'tiers' => 'Facturé par un fournisseur', 'etude' => 'À étudier ensemble'];

    protected $fillable = [...self::PUBLIC, 'position', 'is_published'];

    protected $casts = [
        'offers' => 'array', 'examples' => 'array', 'steps' => 'array', 'costs' => 'array', 'protection' => 'array', 'faq' => 'array',
        'is_published' => 'boolean',
    ];

    public function scopePublished(Builder $query): Builder
    {
        return $query->where('is_published', true)->orderBy('position')->orderBy('id');
    }
}
