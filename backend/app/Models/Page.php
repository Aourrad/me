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
    ];

    protected $casts = [
        'seo' => 'array',
        'blocks' => 'array',
    ];

    public function getRouteKeyName(): string
    {
        return 'slug';
    }
}
