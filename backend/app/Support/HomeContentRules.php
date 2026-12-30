<?php

namespace App\Support;

/**
 * Règles Laravel du contrat de la home : miroir exact de isHomeContent()
 * (shared/homeContent.ts). Toute borne changée ici doit l'être là-bas, et les
 * fixtures partagées (database/data/) le vérifient des deux côtés.
 */
class HomeContentRules
{
    // Miroir de shared/site.ts : une origine https seule, et un code sans balise.
    private const SITE_URL = '#^https://[A-Za-z0-9.-]+(:(6553[0-5]|655[0-2][0-9]|65[0-4][0-9]{2}|6[0-4][0-9]{3}|[1-5][0-9]{4}|[1-9][0-9]{0,3}))?$#D';

    private const SITE_TOKEN = '/^[A-Za-z0-9_-]{1,100}$/D';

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

            'about.skills' => ['sometimes', 'required', 'array', 'list', 'min:2', 'max:6'],
            ...$item('about.skills'),
            'about.skills.*.d' => ['required', 'string', 'max:200'],
            'about.skills.*.tags' => ['present', 'array', 'max:6'],
            'about.skills.*.tags.*' => ['required', 'string', 'max:30'],

            'projets' => ['required', 'array'],
            'projets.title' => ['required', 'string', 'max:120'],
            'projets.lead' => ['required', 'string', 'max:400'],
            'projets.items' => ['required', 'array', 'list', 'min:1', 'max:6'],
            ...$item('projets.items'),
            'projets.items.*.h' => ['required', 'string', 'max:80'],
            'projets.items.*.p' => ['required', 'string', 'max:300'],
            'projets.items.*.href' => ['required', 'string', 'regex:'.self::LINK],
            'projets.items.*.img' => ['sometimes', 'required', 'string', 'regex:'.self::PATH],

            'projets.items.*.detail' => ['sometimes', 'required', 'array'],
            'projets.items.*.detail.problem' => ['required_with:projets.items.*.detail', 'string', 'max:400'],
            'projets.items.*.detail.decision' => ['required_with:projets.items.*.detail', 'string', 'max:600'],
            'projets.items.*.detail.result' => ['required_with:projets.items.*.detail', 'string', 'max:400'],
            'projets.items.*.detail.tools' => ['required_with:projets.items.*.detail', 'array', 'min:1', 'max:8'],
            'projets.items.*.detail.tools.*' => ['required', 'string', 'max:30'],
            'projets.items.*.detail.schema' => ['sometimes', 'required', 'in:sso,cicd,rag'],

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
            'ia.nodes.*.example' => ['sometimes', 'required', 'string', 'max:200'],
            'ia.nodes.*.benefit' => ['sometimes', 'required', 'string', 'max:200'],

            'stack' => ['required', 'array'],
            'stack.title' => ['required', 'string', 'max:120'],
            'stack.items' => ['required', 'array', 'list', 'min:3', 'max:8'],
            ...$item('stack.items', 24),
            'stack.items.*.d' => ['required', 'string', 'max:160'],
            'stack.items.*.plain' => ['sometimes', 'required', 'string', 'max:160'],

            'colophon' => ['required', 'array'],
            'colophon.title' => ['required', 'string', 'max:120'],
            'colophon.body' => ['required', 'string', 'max:600'],

            'hero' => ['sometimes', 'required', 'array'],
            'hero.tagline' => ['required_with:hero', 'string', 'max:120'],
            'hero.lead' => ['required_with:hero', 'string', 'max:400'],
            'hero.mark' => ['required_with:hero', 'string', 'max:120'],

            'footer' => ['sometimes', 'required', 'array'],
            'footer.title' => ['required_with:footer', 'string', 'max:120'],
            'footer.body' => ['required_with:footer', 'string', 'max:400'],

            'parcours' => ['sometimes', 'required', 'array'],
            'parcours.items' => ['required_with:parcours', 'array', 'list', 'min:1', 'max:12'],
            'parcours.items.*' => ['required', 'array'],
            'parcours.items.*.period' => ['required', 'string', 'max:60'],
            'parcours.items.*.company' => ['required', 'string', 'max:60'],
            'parcours.items.*.role' => ['required', 'string', 'max:80'],
            'parcours.items.*.text' => ['required', 'string', 'max:400'],

            'iaPage' => ['sometimes', 'required', 'array'],
            'iaPage.title' => ['required_with:iaPage', 'string', 'max:120'],
            'iaPage.lead' => ['required_with:iaPage', 'string', 'max:400'],
            'iaPage.notions' => ['required_with:iaPage', 'array', 'list', 'min:1', 'max:10'],
            ...$item('iaPage.notions'),
            'iaPage.notions.*.d' => ['required', 'string', 'max:300'],
            'iaPage.rules' => ['required_with:iaPage', 'array', 'list', 'min:1', 'max:8'],
            ...$item('iaPage.rules'),
            'iaPage.rules.*.d' => ['required', 'string', 'max:300'],

            'site' => ['sometimes', 'required', 'array'],
            'site.url' => ['sometimes', 'required', 'string', 'max:200', 'regex:'.self::SITE_URL],
            'site.googleVerification' => ['sometimes', 'required', 'string', 'regex:'.self::SITE_TOKEN],

            'faq' => ['sometimes', 'required', 'array'],
            'faq.title' => ['required_with:faq', 'string', 'max:120'],
            'faq.items' => ['required_with:faq', 'array', 'list', 'min:1', 'max:8'],
            'faq.items.*' => ['required', 'array'],
            'faq.items.*.q' => ['required', 'string', 'max:160', 'distinct'],
            'faq.items.*.a' => ['required', 'string', 'max:600'],
        ];

        // Les champs cités par `required_with` portent le même préfixe que les clés, sinon la règle ne joue jamais.
        return collect($rules)->mapWithKeys(fn ($r, $k) => [
            $prefix.$k => preg_replace('/^required_with:/', 'required_with:'.$prefix, $r),
        ])->all();
    }

    /**
     * Forme stable avant validation : listes réindexées (le Repeater Filament
     * produit des clés UUID), champs facultatifs vides retirés (jamais de null dans la réponse).
     */
    public static function normalize(array $data): array
    {
        $list = fn ($v) => is_array($v) ? array_values($v) : $v;

        $data['projets']['items'] = array_map(function ($item) {
            if (! isset($item['img']) || $item['img'] === '') {
                unset($item['img']);
            }

            $detail = array_filter($item['detail'] ?? [], fn ($v) => $v !== null && $v !== '' && $v !== []);
            if ($detail) {
                $item['detail'] = isset($detail['tools']) ? [...$detail, 'tools' => array_values($detail['tools'])] : $detail;
            } else {
                unset($item['detail']);
            }

            return $item;
        }, $list($data['projets']['items'] ?? []));

        if (empty($data['about']['skills'])) {
            unset($data['about']['skills']);
        } else {
            $data['about']['skills'] = array_map(fn ($s) => [...$s, 'tags' => array_values($s['tags'] ?? [])], $list($data['about']['skills']));
        }

        // Titre seul : conservé, la validation réclame des questions plutôt que de le perdre.
        if (empty($data['faq']['items']) && blank($data['faq']['title'] ?? null)) {
            unset($data['faq']);
        } else {
            $data['faq']['items'] = $list($data['faq']['items'] ?? []);
        }
        // Bloc entièrement vide : retiré, le site affiche sa version embarquée.
        foreach (['hero', 'footer'] as $block) {
            if (! array_filter($data[$block] ?? [], fn ($v) => filled($v))) {
                unset($data[$block]);
            }
        }
        if (empty($data['parcours']['items'])) {
            unset($data['parcours']);
        } else {
            $data['parcours']['items'] = $list($data['parcours']['items']);
        }
        $data['methode']['steps'] = $list($data['methode']['steps'] ?? []);
        $data['ia']['nodes'] = array_map(fn ($n) => [
            ...array_filter($n, fn ($v, $k) => ! in_array($k, ['example', 'benefit'], true) || filled($v), ARRAY_FILTER_USE_BOTH),
            'tags' => array_values($n['tags'] ?? []),
        ], $list($data['ia']['nodes'] ?? []));
        if (! array_filter($data['iaPage'] ?? [], fn ($v) => filled($v))) {
            unset($data['iaPage']);
        } else {
            $data['iaPage']['notions'] = $list($data['iaPage']['notions'] ?? []);
            $data['iaPage']['rules'] = $list($data['iaPage']['rules'] ?? []);
        }
        $data['ia']['hub']['tags'] = array_values($data['ia']['hub']['tags'] ?? []);
        $data['stack']['items'] = array_map(function ($item) {
            if (blank($item['plain'] ?? null)) {
                unset($item['plain']);
            }

            return $item;
        }, $list($data['stack']['items'] ?? []));

        $site = array_filter($data['site'] ?? [], fn ($v) => filled($v));
        if (isset($site['url'])) {
            $site['url'] = rtrim($site['url'], '/');
        }
        if ($site) {
            $data['site'] = $site;
        } else {
            unset($data['site']);
        }

        return $data;
    }
}
