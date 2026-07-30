<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** Version « carte » (liste du journal) : sans les blocs. */
class ArticleCardResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'slug' => $this->slug,
            'kicker' => $this->kicker,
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
