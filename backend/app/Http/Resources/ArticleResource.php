<?php

namespace App\Http\Resources;

use App\Http\Resources\Concerns\TransformsBlocks;
use App\Models\Article;
use App\Models\CaseStudy;
use App\Models\Service;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** Article complet (page de lecture). Miroir de l'interface Article du frontend. */
class ArticleResource extends JsonResource
{
    use TransformsBlocks;

    public function toArray(Request $request): array
    {
        $label = Article::CATEGORIES[$this->category] ?? null;

        return [
            'slug' => $this->slug,
            'kicker' => $this->kicker ?: ($label ? 'JOURNAL · '.mb_strtoupper($label) : 'JOURNAL'),
            'category' => $label ? ['key' => $this->category, 'label' => $label] : null,
            // Publiées seulement : le slug d'un brouillon peut nommer un client.
            'service' => $this->service === 'intelligence-artificielle' || Service::published()->where('slug', $this->service)->exists() ? $this->service : null,
            'study' => CaseStudy::published()->where('slug', $this->study)->exists() ? $this->study : null,
            'locale' => $this->locale,
            'description' => $this->seo_description ?: (string) $this->excerpt,
            'title' => $this->title,
            'excerpt' => $this->excerpt,
            'date' => $this->published_at?->toDateString(),
            'author' => $this->author,
            'readingTime' => $this->reading_time,
            'cover' => [
                'tone' => $this->cover_tone,
                'label' => $this->cover_label,
                'src' => $this->getFirstMediaUrl('cover', 'hero') ?: null,
            ],
            'blocks' => $this->transformBlocks($this->blocks),
        ];
    }
}
