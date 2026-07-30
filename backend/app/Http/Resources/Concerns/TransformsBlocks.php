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

        return array_merge(['type' => $type], $data);
    }

    protected function mediaUrl(string $path): string
    {
        if (str_starts_with($path, 'http://') || str_starts_with($path, 'https://')) {
            return $path;
        }

        return Storage::disk('public')->url($path);
    }
}
