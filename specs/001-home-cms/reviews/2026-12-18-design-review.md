# Revue du design (2026-12-18)

Cible : `docs/designs/home-cms.md`. Étapes réalisées : 5 (Zoom Out), 6 (compréhension),
7 (critique). Rapports bruts : `goldfish-raw/zoom_out_report.md`, `comprehension_report.md`,
`critic_report.md`. Résolution : `goldfish-raw/goldfish_review_report.md`.

Bilan : 29 items après regroupement. 22 corrigés dans le design, 2 contestés, 5 écartés.

## Décisions de l'auteur

- Toutes les corrections proposées sont acceptées.
- #2 : cache Laravel retiré (`CACHE_STORE=database`, aucun gain). Revient sur la décision 6 du brief.
- #5 : la ligne `home` est exclue de l'ancien `PageResource` Filament et n'est plus semée par
  `PageSeeder`. Le reste de l'ancien chemin est conservé.
- #12 : pas de route Nitro. Compromis consigné dans « Risques et parades ».
- Constitution amendée en 1.1.0 (principe V, retrait d'EGM du flux).

## Arrêt de la revue

EGM est abandonné le 2026-12-18 (trop lent). Les étapes 8 (Zoom Out intermédiaire) et 9 (aucun
plan détaillé à évaluer) ne sont pas lancées. Le design est approuvé et sert d'entrée à
`/speckit-specify`.
