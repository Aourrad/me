<?php

namespace Database\Seeders;

use App\Models\Page;
use Illuminate\Database\Seeder;

/**
 * Page d'exemple du chemin à blocs (pages/{slug}, useCmsContent). Ne sert PAS la
 * home : elle a son propre contrat (GET v1/home, HomeContentSeeder).
 */
class PageSeeder extends Seeder
{
    public function run(): void
    {
        Page::updateOrCreate(['slug' => 'exemple'], [
            'title' => 'ÉPURE — Studio',
            'seo' => [
                'title' => 'ÉPURE — Studio · Ingénierie & design',
                'description' => "Studio d'ingénierie et de design. Plateformes, portails d'authentification, infrastructures GitOps et expériences web sur mesure.",
            ],
            'blocks' => [
                ['type' => 'hero', 'data' => [
                    'id' => 's0',
                    'kicker' => '§00 · STUDIO · INGÉNIERIE & DESIGN',
                    'title' => 'Infrastructure numérique sur mesure.',
                    'lead' => 'Une couche unifiée qui transforme le complexe en évident.',
                ]],
                ['type' => 'section', 'data' => [
                    'id' => 's1',
                    'align' => 'r',
                    'kicker' => 'FONDATION',
                    'title' => 'Pensée pour des workflows exigeants.',
                    'lead' => 'Plateformes, portails d’authentification centralisée, infrastructures GitOps.',
                ]],
            ],
        ]);
    }
}
