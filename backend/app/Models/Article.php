<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

class Article extends Model
{
    protected $fillable = [
        'slug',
        'kicker',
        'title',
        'excerpt',
        'author',
        'reading_time',
        'cover_tone',
        'cover_label',
        'blocks',
        'status',
        'published_at',
        'seo_description',
    ];

    protected $casts = [
        'blocks' => 'array',
        'published_at' => 'date',
        'reading_time' => 'integer',
    ];

    public function getRouteKeyName(): string
    {
        return 'slug';
    }

    /** Uniquement les articles publiés et dont la date est passée. */
    public function scopePublished(Builder $query): Builder
    {
        return $query
            ->where('status', 'published')
            ->whereNotNull('published_at')
            ->where('published_at', '<=', now());
    }
}
