<?php

namespace Database\Seeders;

use App\Models\Article;
use Illuminate\Database\Seeder;

/**
 * Porte le contenu de démo du frontend (app/composables/useArticle.ts) en base.
 * Les blocs sont au format Filament Builder [{ type, data }] → l'API les aplatit.
 */
class ArticleSeeder extends Seeder
{
    public function run(): void
    {
        foreach ($this->articles() as $a) {
            Article::updateOrCreate(['slug' => $a['slug']], $a);
        }
    }

    private function articles(): array
    {
        return [
            [
                'slug' => 'systeme-de-particules-webgl',
                'category' => 'web-mobile',
                'service' => 'application-web',
                'kicker' => 'JOURNAL · INGÉNIERIE',
                'title' => 'Anatomie d’un système de particules WebGL',
                'excerpt' => 'Comment un nuage de quelques milliers d’instances morphe au fil du scroll — du signal brut à une structure lisible, sans sacrifier le budget FPS.',
                'author' => 'Studio ÉPURE',
                'reading_time' => 7,
                'cover_tone' => 'prime',
                'cover_label' => 'COVER · SYS.PARTICLES',
                'status' => 'published',
                'published_at' => '2026-07-18',
                'blocks' => [
                    ['type' => 'paragraph', 'data' => ['html' => 'Un fond WebGL n’a d’intérêt que s’il <strong>sert le propos</strong>. Le nuage matérialise l’idée : <em>du signal à la structure</em>.']],
                    ['type' => 'heading', 'data' => ['text' => 'Le problème', 'level' => 2]],
                    ['type' => 'paragraph', 'data' => ['html' => 'Rendre plusieurs milliers de points à 60 fps, en SSR, sans casser l’accessibilité ni <code>prefers-reduced-motion</code>.']],
                    ['type' => 'image', 'data' => ['tone' => 'iris', 'ratio' => '16 / 9', 'label' => 'FIG.01', 'caption' => 'Le nuage au repos, avant morph.']],
                    ['type' => 'heading', 'data' => ['text' => 'Anatomie du système', 'level' => 2]],
                    ['type' => 'paragraph', 'data' => ['html' => 'Une géométrie instanciée, quatre états cibles, un shader qui interpole selon une progression <code>0..1</code>.']],
                    ['type' => 'schema', 'data' => ['caption' => 'Chaîne de rendu : progression → morph → climat → rendu.']],
                    ['type' => 'quote', 'data' => ['text' => 'La matière ne doit pas distraire du texte : elle doit lui donner de la profondeur.', 'cite' => 'Note de direction artistique']],
                    ['type' => 'heading', 'data' => ['text' => 'Exploration visuelle', 'level' => 2]],
                    ['type' => 'gallery', 'data' => ['caption' => 'Itérations : densité, blending, virage chaud.', 'items' => [
                        ['tone' => 'prime', 'label' => 'ITER.01'],
                        ['tone' => 'iris', 'label' => 'ITER.02'],
                        ['tone' => 'blue', 'label' => 'ITER.03'],
                        ['tone' => 'amber', 'label' => 'ITER.04'],
                    ]]],
                    ['type' => 'heading', 'data' => ['text' => 'Prototype interactif', 'level' => 2]],
                    ['type' => 'prototype', 'data' => ['url' => '/', 'title' => 'epure — live', 'caption' => 'Prototype embarqué (rendu réel).']],
                ],
            ],
            [
                'slug' => 'bloom-maison-sans-postprocessing',
                'category' => 'architecture',
                'service' => 'application-web',
                'kicker' => 'JOURNAL · WEBGL',
                'title' => 'Un bloom maison, sans librairie',
                'excerpt' => 'Pourquoi on a retiré la lib postprocessing pour reconstruire un bloom léger — compatible SSR et three r0.171.',
                'author' => 'Studio ÉPURE',
                'reading_time' => 5,
                'cover_tone' => 'iris',
                'cover_label' => 'COVER · BLOOM',
                'status' => 'published',
                'published_at' => '2026-07-11',
                'blocks' => [
                    ['type' => 'paragraph', 'data' => ['html' => 'La lib <code>postprocessing</code> cassait le SSR. On l’a remplacée par une passe additive maison — <strong>zéro dépendance</strong>.']],
                    ['type' => 'heading', 'data' => ['text' => 'Le principe', 'level' => 2]],
                    ['type' => 'paragraph', 'data' => ['html' => 'Extraire les hautes lumières, flouter en deux passes séparables, recomposer en <em>additif</em>.']],
                    ['type' => 'image', 'data' => ['tone' => 'iris', 'ratio' => '16 / 9', 'label' => 'FIG.01', 'caption' => 'Extraction puis flou séparable.']],
                    ['type' => 'quote', 'data' => ['text' => 'La meilleure dépendance est celle qu’on n’ajoute pas.', 'cite' => 'Principe d’ingénierie']],
                ],
            ],
            [
                'slug' => 'degradation-fps-reversible',
                'category' => 'conseils',
                'service' => 'application-web',
                'kicker' => 'JOURNAL · PERFORMANCE',
                'title' => 'Une dégradation FPS réversible',
                'excerpt' => 'Quand le framerate chute, le système se simplifie par paliers — puis revient à pleine qualité dès que possible.',
                'author' => 'Studio ÉPURE',
                'reading_time' => 6,
                'cover_tone' => 'amber',
                'cover_label' => 'COVER · FPS',
                'status' => 'published',
                'published_at' => '2026-07-04',
                'blocks' => [
                    ['type' => 'paragraph', 'data' => ['html' => 'Un fond animé ne doit jamais figer la page. On mesure le FPS ; sous un seuil, on coupe le bloom, puis on <strong>rétablit</strong>.']],
                    ['type' => 'heading', 'data' => ['text' => 'Les paliers', 'level' => 2]],
                    ['type' => 'list', 'data' => ['items' => ['Palier 0 — pleine qualité', 'Palier 1 — bloom coupé', 'Palier 2 — densité réduite']]],
                    ['type' => 'image', 'data' => ['tone' => 'amber', 'ratio' => '16 / 9', 'label' => 'FIG.01', 'caption' => 'Les paliers, tous réversibles.']],
                ],
            ],
        ];
    }
}
