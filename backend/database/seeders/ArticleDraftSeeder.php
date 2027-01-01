<?php

namespace Database\Seeders;

use App\Models\Article;
use Illuminate\Database\Seeder;

/**
 * Brouillons du Journal à relire dans l'admin. À lancer à la demande :
 * php artisan db:seed --class=ArticleDraftSeeder. Ne réécrit et ne publie rien.
 */
class ArticleDraftSeeder extends Seeder
{
    public function run(): void
    {
        $drafts = json_decode(file_get_contents(database_path('data/articles-drafts.json')), true, flags: JSON_THROW_ON_ERROR);
        foreach ($drafts as $draft) {
            Article::firstOrCreate(['slug' => $draft['slug']], ['status' => 'draft', 'published_at' => null] + $draft);
        }
    }
}
