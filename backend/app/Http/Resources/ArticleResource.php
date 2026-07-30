<?php

namespace App\Http\Resources;

use App\Http\Resources\Concerns\TransformsBlocks;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** Article complet (page de lecture). Miroir de l'interface Article du frontend. */
class ArticleResource extends JsonResource
{
    use TransformsBlocks;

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
                'src' => $this->getFirstMediaUrl('cover', 'hero') ?: null,
            ],
            'blocks' => $this->transformBlocks($this->blocks),
        ];
    }
}
