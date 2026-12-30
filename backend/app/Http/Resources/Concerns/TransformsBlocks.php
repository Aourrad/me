<?php

namespace App\Http\Resources\Concerns;

use Illuminate\Support\Facades\Storage;

/**
 * Filament stocke les blocs sous la forme [{ type, data:{...} }].
 * Le frontend attend l'union aplatie { type, ...champs }.
 * On aplatit et on résout les chemins média en URLs absolues.
 */
trait TransformsBlocks
{
    protected function transformBlocks(?array $blocks): array
    {
        return collect($blocks ?? [])
            ->map(fn ($block) => $this->transformBlock((array) $block))
            ->values()
            ->all();
    }

    protected function transformBlock(array $block): array
    {
        $type = $block['type'] ?? 'paragraph';
        $data = $block['data'] ?? [];

        // Rendu en v-html : le texte saisi est assaini avant de quitter l'API.
        if ($type === 'paragraph') {
            $data['html'] = str((string) ($data['html'] ?? ''))->sanitizeHtml()->toString();
        }

        if ($type === 'image' && ! empty($data['src'])) {
            $data['src'] = $this->mediaUrl($data['src']);
        }

        if ($type === 'gallery' && ! empty($data['items'])) {
            $data['items'] = array_map(function ($item) {
                if (! empty($item['src'])) {
                    $item['src'] = $this->mediaUrl($item['src']);
                }

                return $item;
            }, $data['items']);
        }

        // Le type du bloc l'emporte : une clé `type` dans les données ne contourne pas l'assainissement.
        return array_merge($data, ['type' => $type]);
    }

    protected function mediaUrl(string $path): string
    {
        if (str_starts_with($path, 'http://') || str_starts_with($path, 'https://')) {
            return $path;
        }

        return Storage::disk('public')->url($path);
    }
}
