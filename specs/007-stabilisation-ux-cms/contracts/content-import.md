# Contrat : `php artisan content:import`

Source : `database/data/home-content.json`. Cible : `pages.slug = home`.

- Sans option : **simulation**. Affiche la version courante et la liste des clés à ajouter. N'écrit rien.
- `--apply` : sauvegarde la version courante, ajoute, incrémente la version.

Ajoute seulement les clés absentes : sections facultatives entières (`faq`, `about.skills`), et dans les listes,
les champs facultatifs (`detail`, `plain`) des éléments appariés par `k`. N'ajoute ni élément de liste ni valeur
à la place d'une valeur existante.

Refus (code de sortie 1, rien écrit) : base sans contenu, résultat rejeté par `HomeContentRules`.

Limite : une section supprimée volontairement réapparaît dans la simulation ; relire avant `--apply`.

Restauration : depuis « Contenu de la home » dans Filament, liste des versions avec date et motif.
