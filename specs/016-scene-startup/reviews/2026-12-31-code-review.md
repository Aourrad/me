# Revue de code : 2026-12-31
Relecture par un agent indépendant, sans exécution des tests.

| Gravité | Constat | Suite |
|---|---|---|
| Moyenne | Le test « moteur introuvable » passait aussi grâce à la limite de 3 s | corrigé : retrait exigé en moins de 2 s |
| Faible | Titre à la largeur de son texte : lignes non recalculées quand la fenêtre s'élargit | corrigé : largeur d'origine rendue |
| Faible | Voile peint avant l'arrivée du titre | corrigé |
| Faible | « Pas rejoué au retour » pouvait passer grâce au cache | corrigé : seuil ramené à zéro au retour |
| Faible | Lecture de `.output` au chargement du fichier de test | corrigé |
| Faible | Nettoyage des temporisations non prouvé par le test de départ | non corrigé : sans effet visible, vérifié à la lecture |

Trouvé pendant la vérification : une image vide à chaque changement de résolution du moteur, déjà présente avant le lot ; corrigé (`useExperience.ts`).
