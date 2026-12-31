<?php

namespace App\Console\Commands;

use App\Models\Page;
use App\Models\Service;
use App\Support\HomeContentRules;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;

/** Ajoute au contenu en base les champs apparus dans la source. Ne remplace que les blocs nommés par --replace. */
class ImportContent extends Command
{
    protected $signature = 'content:import {--apply : Écrire ; sans cette option, simulation}
        {--replace=* : Bloc à remplacer par la version livrée (ex. ia)}';

    protected $description = 'Ajouter au contenu de la home les champs facultatifs manquants';

    public function handle(): int
    {
        // Lecture, fusion et écriture sous le même verrou : pas d'enregistrement admin écrasé entre-temps.
        return DB::transaction(fn () => $this->import());
    }

    private function import(): int
    {
        $page = Page::where('slug', 'home')->lockForUpdate()->first();
        if (! $page?->sections) {
            $this->error('Aucun contenu en base : lancer d’abord le seed.');

            return self::FAILURE;
        }

        $source = json_decode(file_get_contents(database_path('data/home-content.json')), true, flags: JSON_THROW_ON_ERROR);
        if ($unknown = array_diff($this->option('replace'), array_keys($source))) {
            $this->error('Bloc inconnu : '.implode(', ', $unknown));

            return self::FAILURE;
        }
        [$result, $added] = $this->merge($page->sections, $source);
        foreach ($this->option('replace') as $block) {
            if ($result[$block] != $source[$block]) {
                $result[$block] = $source[$block];
                $added[] = "$block (remplacé)";
            }
        }

        // Nul = jamais rempli ; une liste vidée dans l'admin reste vide.
        $protections = array_filter(array_column(json_decode(file_get_contents(database_path('data/services.json')), true, flags: JSON_THROW_ON_ERROR), 'protection', 'slug'));
        $services = Service::whereIn('slug', array_keys($protections))->whereNull('protection')->lockForUpdate()->get();
        foreach ($services as $service) {
            $added[] = "services[$service->slug].protection";
        }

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

        if ($result != $page->sections) {
            $page->writeSections($result, 'import');
        }
        foreach ($services as $service) {
            $service->update(['protection' => $protections[$service->slug]]);
        }
        $this->info("Contenu enregistré, version {$page->content_version}.");

        return self::SUCCESS;
    }

    /** @return array{0: array, 1: list<string>} contenu complété et clés ajoutées */
    private function merge(array $content, array $source): array
    {
        $added = [];

        foreach (['hero', 'footer', 'parcours', 'iaPage', 'faq'] as $block) {
            if (! isset($content[$block]) && isset($source[$block])) {
                $content[$block] = $source[$block];
                $added[] = $block;
            }
        }
        if (! isset($content['about']['skills']) && isset($source['about']['skills'])) {
            $content['about']['skills'] = $source['about']['skills'];
            $added[] = 'about.skills';
        }

        // `#projets` est la valeur d'attente d'avant les études de cas ; un lien choisi dans l'admin reste tel quel.
        $links = array_column($source['projets']['items'], 'href', 'h');
        foreach ($content['projets']['items'] ?? [] as $i => $item) {
            $link = $links[$item['h'] ?? ''] ?? '#projets';
            if (($item['href'] ?? null) === '#projets' && $link !== '#projets') {
                $content['projets']['items'][$i]['href'] = $link;
                $added[] = "projets.items[{$item['h']}].href";
            }
        }

        // Le `k` d'un projet n'est que son rang (« PROJET · 01 ») : seul le titre l'identifie.
        foreach (['projets' => ['detail', 'h'], 'stack' => ['plain', 'k']] as $section => [$field, $id]) {
            $known = array_column($source[$section]['items'], $field, $id);
            foreach ($content[$section]['items'] ?? [] as $i => $item) {
                $key = $item[$id] ?? '';
                if (! isset($item[$field]) && isset($known[$key])) {
                    $content[$section]['items'][$i][$field] = $known[$key];
                    $added[] = "$section.items[$key].$field";
                }
            }
        }

        return [$content, $added];
    }
}
