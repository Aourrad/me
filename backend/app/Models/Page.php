<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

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
    ];

    public function getRouteKeyName(): string
    {
        return 'slug';
    }
}
