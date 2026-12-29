<?php

namespace App\Console\Commands;

use App\Models\Page;
use App\Support\HomeContentRules;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Validator;

/** Ajoute au contenu en base les champs apparus dans la source, sans jamais rien remplacer. */
class ImportContent extends Command
{
    protected $signature = 'content:import {--apply : Écrire ; sans cette option, simulation}';

    protected $description = 'Ajouter au contenu de la home les champs facultatifs manquants';

    public function handle(): int
    {
        $page = Page::where('slug', 'home')->first();
        if (! $page?->sections) {
            $this->error('Aucun contenu en base : lancer d’abord le seed.');

            return self::FAILURE;
        }

        $source = json_decode(file_get_contents(database_path('data/home-content.json')), true, flags: JSON_THROW_ON_ERROR);
        [$result, $added] = $this->merge($page->sections, $source);

        $this->line("Version courante : {$page->content_version}");
        if (! $added) {
            $this->info('Rien à ajouter.');

            return self::SUCCESS;
        }
        foreach ($added as $key) {
            $this->line("  + $key");
        }

        $validator = Validator::make($result, HomeContentRules::rules());
        if ($validator->fails()) {
            $this->error('Résultat invalide, rien n’est écrit : '.$validator->errors()->first());

            return self::FAILURE;
        }

        if (! $this->option('apply')) {
            $this->info('Simulation : relancer avec --apply pour écrire.');

            return self::SUCCESS;
        }

        $page->writeSections($result, 'import');
        $this->info("Contenu enregistré, version {$page->content_version}.");

        return self::SUCCESS;
    }

    /** @return array{0: array, 1: list<string>} contenu complété et clés ajoutées */
    private function merge(array $content, array $source): array
    {
        $added = [];

        if (! isset($content['faq']) && isset($source['faq'])) {
            $content['faq'] = $source['faq'];
            $added[] = 'faq';
        }
        if (! isset($content['about']['skills']) && isset($source['about']['skills'])) {
            $content['about']['skills'] = $source['about']['skills'];
            $added[] = 'about.skills';
        }

        foreach (['projets' => 'detail', 'stack' => 'plain'] as $section => $field) {
            $known = array_column($source[$section]['items'], $field, 'k');
            foreach ($content[$section]['items'] ?? [] as $i => $item) {
                $k = $item['k'] ?? '';
                if (! isset($item[$field]) && isset($known[$k])) {
                    $content[$section]['items'][$i][$field] = $known[$k];
                    $added[] = "$section.items[$k].$field";
                }
            }
        }

        return [$content, $added];
    }
}
