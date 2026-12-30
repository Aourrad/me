<?php

namespace App\Http\Resources;

use App\Models\Article;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** Version « carte » (liste du journal) : sans les blocs. */
class ArticleCardResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $label = Article::CATEGORIES[$this->category] ?? null;

        return [
            'slug' => $this->slug,
            'kicker' => $this->kicker ?: ($label ? 'JOURNAL · '.mb_strtoupper($label) : 'JOURNAL'),
            'category' => $label ? ['key' => $this->category, 'label' => $label] : null,
            'locale' => $this->locale,

            'title' => $this->title,
            'excerpt' => $this->excerpt,
            'date' => $this->published_at?->toDateString(),
            'author' => $this->author,
            'readingTime' => $this->reading_time,
            'cover' => [
                'tone' => $this->cover_tone,
                'label' => $this->cover_label,
                'src' => $this->getFirstMediaUrl('cover', 'thumb') ?: null,
            ],
        ];
    }
}
