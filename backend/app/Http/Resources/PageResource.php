<?php

namespace App\Http\Resources;

use App\Http\Resources\Concerns\TransformsBlocks;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Page à blocs (pages/{slug}) : miroir de l'interface CmsPage du frontend.
 * Ne sert pas la home (HomeController, contrat shared/homeContent.ts).
 */
class PageResource extends JsonResource
{
    use TransformsBlocks;

    public function toArray(Request $request): array
    {
        return [
            'slug' => $this->slug,
            'seo' => [
                'title' => $this->seo['title'] ?? $this->title,
                'description' => $this->seo['description'] ?? '',
                'ogImage' => $this->seo['ogImage'] ?? null,
            ],
            'blocks' => $this->transformBlocks($this->blocks),
        ];
    }
}
