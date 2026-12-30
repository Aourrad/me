<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

/** Choix proposés sur /contact. Le libellé est copié dans la demande. */
class ProjectRequestOption extends Model
{
    public const KINDS = ['type' => 'Prestation', 'stage' => 'État du projet', 'budget' => 'Tranche de budget'];

    public $timestamps = false;

    protected $fillable = ['kind', 'slug', 'label', 'position', 'is_active'];

    protected $casts = ['is_active' => 'boolean'];

    public function scopeActive(Builder $query): Builder
    {
        return $query->where('is_active', true)->orderBy('position')->orderBy('id');
    }
}
