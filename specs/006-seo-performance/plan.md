# Implementation Plan: SEO et performance

**Branch**: `006-seo-performance` · **Spec**: [spec.md](spec.md)

## Technical Context

Nuxt 4 (Nitro), Laravel/Filament, nginx d'edge, Umami (profil Compose). Aucune dépendance npm ajoutée.

## Constitution Check

I texte au SSR ✔ · II moteur inchangé, seulement importé plus tard ✔ · III rien de visible ajouté ✔ ·
IV `COUNT` inchangé ✔ · V champ `site` facultatif, validé des deux côtés ✔ · VI tests avant code ✔

## Décisions

| Sujet | Décision |
|---|---|
| Adresse et code Search Console | champ facultatif `site` du contenu, onglet « Référencement » ; `https://hôte` seul |
| Repli | origine de la requête |
| Canonique, `og:url`, vérification | posés une fois dans `app.vue` |
| Robots, plan du site | routes Nitro ; seuls les articles rendus par l'API sont listés |
| Moteur 3D et Atropos | `import()` dans le composant |
| Polices | woff2 (licence OFL) dans `public/fonts`, cache d'un an |
| Umami | profil `stats` de la prod, base dédiée, tableau de bord sur 127.0.0.1 ; l'edge relaie `/stats/script.js` et `/stats/api/send` |
| Événements | appels `umami.track` explicites : les attributs `data-umami-event` navigueraient à la place de Lenis |
| Droits | `entrypoint.sh` : groupe `www-data` hors production, sans changer le propriétaire des fichiers du poste |
