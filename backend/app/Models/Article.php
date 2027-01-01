<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Spatie\Image\Enums\Fit;
use Spatie\MediaLibrary\HasMedia;
use Spatie\MediaLibrary\InteractsWithMedia;
use Spatie\MediaLibrary\MediaCollections\Models\Media;

class Article extends Model implements HasMedia
{
    use InteractsWithMedia;

    /** Sans SVG : il peut porter du script, servi depuis l'origine de l'admin. */
    public const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];

    /** Catégories du Journal (docs/product/editorial-strategy.md) ; la clé part aussi à la mesure. */
    public const CATEGORIES = [
        'site-internet' => 'Site internet',
        'web-mobile' => 'Web et mobile',
        'ia' => 'Intelligence artificielle',
        'identite-visuelle' => 'Identité visuelle',
        'architecture' => 'Architecture',
        'hebergement' => 'Hébergement',
        'devops' => 'DevOps',
        'securite-identite' => 'Sécurité et identité',
        'conseils' => 'Conseils',
        'retours-experience' => 'Retours d’expérience',
    ];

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
        'category',
        'service',
        'study',
        'locale',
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

    /**
     * Image de couverture (une seule) gérée par spatie/laravel-medialibrary.
     * Optionnelle : sans image, le frontend affiche le placeholder aurora (teinte).
     */
    public function registerMediaCollections(): void
    {
        $this->addMediaCollection('cover')
            ->singleFile()
            ->acceptsMimeTypes(self::IMAGE_TYPES);
    }

    /** Conversions générées à l'upload (sync : QUEUE_CONNECTION=sync). */
    public function registerMediaConversions(?Media $media = null): void
    {
        $this->addMediaConversion('thumb')
            ->fit(Fit::Crop, 720, 450)
            ->format('webp')
            ->nonQueued();

        $this->addMediaConversion('hero')
            ->fit(Fit::Max, 1600, 1200)
            ->format('webp')
            ->nonQueued();
    }
}
