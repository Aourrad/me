# Recherche — lot 016
- **Première image** : `createExperience` revient avant tout rendu ; la première image est dans la boucle. Décision : un rappel `onReady` après le premier rendu. Écarté : attendre la fin de l'import (la compilation des shaders reste à venir).
- **Dessin du motif** : éléments HTML animés en CSS (`transform`, `opacity`). Écartés : canvas 2D (code et boucle en plus), SVG animé (mêmes effets, plus de balises).
- **Une fois par onglet** : variable de module. Écarté : `sessionStorage`, qui supprimerait le motif après un rechargement lent.
- **Voile** : même technique que le chapô (`color-mix` et ombre floue). Écarté : zone d'atténuation dans le shader, à recalculer pour chaque section et chaque largeur.
