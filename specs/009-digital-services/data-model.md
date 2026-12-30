# Data model: Services

Table `services`

| Champ | Type | Règle |
|---|---|---|
| `slug` | texte, unique | minuscules, chiffres, tirets ; figé après création (adresse et `/contact?type=…`) |
| `name` | texte | nom de la prestation (menu, fil d'Ariane, moteurs), 80 au plus |
| `title` | texte | titre de la page, 80 au plus |
| `need` | texte | le besoin avec les mots du client, 140 au plus |
| `lead` | texte | 300 au plus |
| `body` | texte long | 300 à 4000, paragraphes séparés par une ligne vide (FR-002) |
| `offers`, `examples` | listes de textes | au moins 1 |
| `steps` | liste `{ b, p }` | au moins 1 |
| `costs` | liste `{ k, p }` | au moins 1 |
| `faq` | liste `{ q, a }` | facultative |
| `description` | texte | description pour les moteurs, 180 au plus |
| `position` | entier | ordre d'affichage |
| `is_published` | booléen | faux par défaut |

Les règles s'appliquent aussi aux brouillons : publier en un clic donne toujours une page complète.
