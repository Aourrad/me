# Recherche

| Sujet | Décision | Écarté |
|---|---|---|
| Modale | `<dialog>` + `showModal()` : piège à focus, Échap et inertie natifs | bibliothèque ; div + focus trap |
| Défilement figé | `lockScroll` fourni par la page (arrêt de Lenis, `overflow`) ; `data-lenis-prevent` sur la fenêtre | laisser Lenis actif |
| Carrousel | `scroll-snap` natif ; diapositives hors champ `inert` | bibliothèque |
| Transformation carte → fiche | `document.startViewTransition` si présent et mouvement permis | animation FLIP maison |
| Carte activable | bouton « Voir la fiche » étiré sur la carte (un `<button>` ne peut pas contenir de titre) | carte entière en `<button>` |
| Ouverture depuis le résumé | `useState('project-open')` | événements en cascade |
| Schémas | listes HTML animées en CSS : adaptatives et lisibles par lecteur d'écran | SVG à positions fixes |
| Arrivée Méthode | retirer `LAND` ; une seule table `STORY`, grille posée à `s = 3` | garder l'atterrissage à 75 % |
