# Research : journal et référencement

- **R1 Colonnes sur `articles`** (roadmap) : `category`, `service`, `study`, `locale`. Pas de table de catégories : la liste est fixe,
  dans `Article::CATEGORIES`, et l'API renvoie la clé (mesure) et le libellé (affichage) ; le front ne la recopie pas.
- **R2 Liens résolus par le front** avec les listes publiées déjà en place (`useServices`, `useCaseStudies`) : la règle « publié seulement »
  reste à un seul endroit.
- **R3 Démonstration gardée derrière `import.meta.dev`** : la constitution (V) veut un front développable sans backend ; FR-002 exclut
  la production. Un build sans API affiche un Journal vide et la démonstration sort du bundle.
- **R4 Journal dans la navigation** : l'accueil demande la liste avec les prestations et études (en parallèle, 1,5 s) ; panne = pas de lien.
- **R5 HTML des paragraphes** : assaini par l'API avec `sanitizeHtml()` (Filament, `symfony/html-sanitizer` déjà installé).
- **R6 Filtre par catégorie** : `?categorie=` sur `/articles`, affiché à partir de deux catégories. Canonique inchangée (`/articles`).
