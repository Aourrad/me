# Quickstart : vérifier le lot 008
1. `/` : accroche, phrase et « Parlons de votre projet » visibles sans défiler ; le bouton mène à `/contact`.
2. Menu : Accueil, À propos, Réalisations, Méthode, IA, Contact. Stack reste dans le rail et au clavier (↓).
3. « L'essentiel en 30 secondes » : au plus 90 mots, « Présenter mon projet » mène à `/contact`.
4. Bas de page : « Une idée en tête ? », révélation conservée, lien « Coulisses ».
5. Admin, « Contenu de la home » : onglets Accueil, Pied de page, Parcours ; vider un bloc rétablit le texte par défaut.

Contenu déjà en base : `php artisan content:import` (simulation, puis `--apply`) ajoute les trois blocs. Les titres existants ne
sont pas remplacés : les saisir dans l'admin d'après `docs/product/editorial-strategy.md`.
