# Modèle de données : Identité professionnelle

Aucune migration. Le contrat `HomeContent` ([001](../001-home-cms/contracts/home-api.md)) est inchangé ; seules les valeurs changent, dans les deux copies de `home-content.json`.

## `profile` (`app/utils/profile.ts`)

| Champ | Changement |
|---|---|
| `role`, `tagline`, `location`, `linkedin` | valeurs du design §1 |
| `seoTitle`, `seoDescription` | nouveaux, design §1 |
| `name`, `monogram`, `email`, `github`, `repo`, `cv` (vide) | inchangés |

## Parcours (constantes de `app/pages/parcours.vue`)

- **Expérience** : `period`, `company`, `role`, `text`. Cinq entrées, de la plus récente à la plus ancienne, sans durée calculée ni lien entre sociétés.
- **Formation** et **langues** : texte fixe.

## Carte projet

L'état « lien » ou « lecture seule » est calculé à l'affichage depuis `href`, jamais stocké.
