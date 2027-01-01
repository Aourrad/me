# Revue de code : 2026-12-31
Relecture par un agent indépendant, sans exécution des tests.

| Gravité | Constat | Suite |
|---|---|---|
| Moyenne | Lien de la Stack vers une fiche qui peut ne pas avoir de mesures | corrigé et testé : lien affiché seulement si elle en a |
| Moyenne | « Nom de domaine : inclus » alors que le domaine se paie au fournisseur | corrigé : réglages inclus, domaine payé au fournisseur |
| Moyenne | Filtrage des robots « sans bloquer les moteurs de recherche » : promesse absolue | corrigé |
| Faible | Remplacement de la Stack en base non documenté | corrigé (`backend/README.md`) |
| Faible | « React si votre projet l'utilise déjà » : expérience non confirmée | phrase retirée ; le nom reste, à confirmer (`BLOCKERS.md`) |
| Faible | Formulaire ouvert pendant l'import : la liste vide écrase les mesures | non corrigé : consigne écrite |

Trouvé pendant la vérification : lien collé aux cartes avec un halo ; section plus haute que l'écran alors qu'elle est épinglée ; au clavier, le défilement rendait la mise en évidence à la carte passée sous la souris. Corrigés.
