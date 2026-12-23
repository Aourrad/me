<?php

namespace App\Support;

/**
 * Règles Laravel du contrat de la home : miroir exact de isHomeContent()
 * (shared/homeContent.ts). Toute borne changée ici doit l'être là-bas, et les
 * fixtures partagées (database/data/) le vérifient des deux côtés.
 */
class HomeContentRules
{
    /**
     * https://…, chemin local "/x" (pas "//"), ou ancre "#…". Aucun blanc, et pas de "/\" :
     * le navigateur retire tab/LF/CR et lit "\" comme "/", soit "//hôte".
     * \x{FEFF} : blanc pour JS, pas pour PCRE.
     */
    public const LINK = '/^(https:\/\/[^\s\x{FEFF}]+|\/(?![\/\\\\])[^\s\x{FEFF}]*|#[^\s\x{FEFF}]*)$/uD';

    /** Chemin local uniquement (aucune image tierce). */
    public const PATH = '/^\/(?![\/\\\\])[^\s\x{FEFF}]*$/uD';

    /** @param string $prefix préfixe des clés (ex. "data." pour un formulaire Filament) */
    public static function rules(string $prefix = ''): array
    {
        $item = fn (string $list, int $k = 40) => [
            "$list.*" => ['required', 'array'],
            "$list.*.k" => ['required', 'string', "max:$k", 'distinct'],
        ];
        $tags = fn (string $at) => [
            "$at.tags" => ['present', 'array', 'max:4'],
            "$at.tags.*" => ['required', 'string', 'max:30'],
        ];

        $rules = [
            'about' => ['required', 'array'],
            'about.title' => ['required', 'string', 'max:120'],
            'about.lead' => ['required', 'string', 'max:400'],

            'projets' => ['required', 'array'],
            'projets.title' => ['required', 'string', 'max:120'],
            'projets.lead' => ['required', 'string', 'max:400'],
            'projets.items' => ['required', 'array', 'list', 'min:1', 'max:6'],
            ...$item('projets.items'),
            'projets.items.*.h' => ['required', 'string', 'max:80'],
            'projets.items.*.p' => ['required', 'string', 'max:300'],
            'projets.items.*.href' => ['required', 'string', 'regex:'.self::LINK],
            'projets.items.*.img' => ['sometimes', 'required', 'string', 'regex:'.self::PATH],

            'methode' => ['required', 'array'],
            'methode.title' => ['required', 'string', 'max:120'],
            'methode.steps' => ['required', 'array', 'list', 'size:3'],
            'methode.steps.*' => ['required', 'array'],
            'methode.steps.*.b' => ['required', 'string', 'max:40'],
            'methode.steps.*.p' => ['required', 'string', 'max:300'],

            'ia' => ['required', 'array'],
            'ia.title' => ['required', 'string', 'max:120'],
            'ia.lead' => ['required', 'string', 'max:400'],
            'ia.hub' => ['required', 'array'],
            'ia.hub.k' => ['required', 'string', 'max:40'],
            'ia.hub.h' => ['required', 'string', 'max:80'],
            'ia.hub.p' => ['required', 'string', 'max:300'],
            ...$tags('ia.hub'),
            'ia.nodes' => ['required', 'array', 'list', 'min:3', 'max:6'],
            ...$item('ia.nodes'),
            'ia.nodes.*.h' => ['required', 'string', 'max:80'],
            'ia.nodes.*.p' => ['required', 'string', 'max:300'],
            ...$tags('ia.nodes.*'),

            'stack' => ['required', 'array'],
            'stack.title' => ['required', 'string', 'max:120'],
            'stack.items' => ['required', 'array', 'list', 'min:3', 'max:8'],
            ...$item('stack.items', 24),
            'stack.items.*.d' => ['required', 'string', 'max:160'],

            'colophon' => ['required', 'array'],
            'colophon.title' => ['required', 'string', 'max:120'],
            'colophon.body' => ['required', 'string', 'max:600'],
        ];

        return collect($rules)->mapWithKeys(fn ($r, $k) => [$prefix.$k => $r])->all();
    }

    /**
     * Forme stable avant validation : listes réindexées (le Repeater Filament
     * produit des clés UUID), `img` vide retiré (jamais de null dans la réponse).
     */
    public static function normalize(array $data): array
    {
        $list = fn ($v) => is_array($v) ? array_values($v) : $v;

        $data['projets']['items'] = array_map(function ($item) {
            if (! isset($item['img']) || $item['img'] === '') {
                unset($item['img']);
            }

            return $item;
        }, $list($data['projets']['items'] ?? []));
        $data['methode']['steps'] = $list($data['methode']['steps'] ?? []);
        $data['ia']['nodes'] = array_map(fn ($n) => [...$n, 'tags' => array_values($n['tags'] ?? [])], $list($data['ia']['nodes'] ?? []));
        $data['ia']['hub']['tags'] = array_values($data['ia']['hub']['tags'] ?? []);
        $data['stack']['items'] = $list($data['stack']['items'] ?? []);

        return $data;
    }
}
