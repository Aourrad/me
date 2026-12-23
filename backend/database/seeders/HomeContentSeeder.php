<?php

namespace Database\Seeders;

use App\Models\Page;
use Illuminate\Database\Seeder;

/**
 * Remplit le contenu de la home depuis database/data/home-content.json
 * (copie de shared/home-content.json) SEULEMENT s'il est vide : ne jamais
 * écraser une modification faite dans Filament.
 */
class HomeContentSeeder extends Seeder
{
    public function run(): void
    {
        $page = Page::firstOrCreate(['slug' => 'home'], ['title' => 'Home']);

        if (! empty($page->sections)) {
            return;
        }

        $page->update([
            'sections' => json_decode(
                file_get_contents(database_path('data/home-content.json')),
                true,
                flags: JSON_THROW_ON_ERROR,
            ),
        ]);
    }
}
