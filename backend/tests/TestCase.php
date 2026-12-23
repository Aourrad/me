<?php

namespace Tests;

use Illuminate\Foundation\Testing\TestCase as BaseTestCase;

abstract class TestCase extends BaseTestCase
{
    /** Fixture valide partagée avec le front (copie de shared/home-content.json). */
    protected function homeFixture(): array
    {
        return json_decode(file_get_contents(database_path('data/home-content.json')), true, flags: JSON_THROW_ON_ERROR);
    }

    /** Variantes invalides partagées ({ name, path, value }, "__delete__" supprime la clé). */
    public static function invalidVariants(): array
    {
        $variants = json_decode(file_get_contents(__DIR__.'/../database/data/home-content.invalid.json'), true, flags: JSON_THROW_ON_ERROR);

        return collect($variants)->mapWithKeys(fn ($v) => [$v['name'] => [$v]])->all();
    }

    /** Variantes valides partagées aux limites du contrat (même format). */
    public static function validVariants(): array
    {
        $variants = json_decode(file_get_contents(__DIR__.'/../database/data/home-content.valid.json'), true, flags: JSON_THROW_ON_ERROR);

        return collect($variants)->mapWithKeys(fn ($v) => [$v['name'] => [$v]])->all();
    }

    /** Même sémantique que applyVariant() de shared/homeContent.ts. */
    protected function applyVariant(array $base, array $variant): array
    {
        $keys = explode('.', $variant['path']);
        $last = array_pop($keys);
        $ref = &$base;
        foreach ($keys as $k) {
            $ref = &$ref[$k];
        }
        if ($variant['value'] === '__delete__') {
            if (array_is_list($ref)) {
                array_splice($ref, (int) $last, 1);
            } else {
                unset($ref[$last]);
            }
        } else {
            $ref[$last] = $variant['value'];
        }

        return $base;
    }
}
