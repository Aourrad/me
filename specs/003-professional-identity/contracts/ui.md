# Contrat d'interface

## Carte projet

| `href` | Rendu |
|---|---|
| `https://…` | lien |
| `#projets`, `/#projets` | lecture seule |
| autre ancre `#…` | lien |
| `/chemin` connu du routeur | lien |
| autre `/chemin` | lecture seule |

- **Lien** : comportement de la version 002, inchangé.
- **Lecture seule** : `<div class="card">` sans `href`, `tabindex`, `data-cursor` ni flèche ; ni zoom, ni bordure de survol, ni libellé ou aimantation du curseur. Inclinaison, saisie/lancer et cascade conservés.
- Même résultat au rendu serveur et dans le navigateur.

## `GET /parcours`

- 200, tout le texte dans le HTML, `h1` unique, expériences dans un `<ol>`.
- `title`, `description`, `og:title`, `og:description` et `og:image` propres à la page ou partagés avec l'accueil (image).
- Retour « ← ÉPURE » vers `/`, atteignable au clavier.

## Accueil

- « Voir mes projets » : `.cta`, vers `#projets`. « Me contacter » : `.link-2`, vers `#contact`.
- Section `about` : lien vers `/parcours`.
