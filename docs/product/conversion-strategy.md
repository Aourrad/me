# Stratégie de conversion

## Un seul appel principal
« Parlons de votre projet » : hero, fin de page service, fin d'étude de cas, footer. Les autres actions restent
secondaires.

## Réduire l'effort
- Formulaire en 3 étapes, peu de champs obligatoires, retour sans perte de saisie.
- « Je ne sais pas encore » et « À définir ensemble » toujours proposés.
- Catégorie présélectionnée depuis un service ou un projet.
- Aucun compte, aucune inscription à une liste.

## Rassurer sans promettre
Parcours réel, démarche expliquée, traitement des données lisible, confirmation après enregistrement effectif,
aucun délai de réponse annoncé tant qu'il n'est pas décidé.

## Mesure (Umami, facultatif)
| Événement | Propriété autorisée |
|---|---|
| `service-consulte` | catégorie |
| `article-consulte` | catégorie (liste fixe) |
| `formulaire-ouvert`, `formulaire-debut`, `formulaire-etape` | étape |
| `formulaire-envoye`, `formulaire-erreur` | catégorie, type d'erreur |
| `projet`, `contact`, `linkedin` | nom du projet ou emplacement |

Sans Umami configuré, rien n'est envoyé (`trackEvent` est déjà sans effet). Le taux de transformation du tableau
de bord Filament vient des statuts des demandes, pas d'Umami.
