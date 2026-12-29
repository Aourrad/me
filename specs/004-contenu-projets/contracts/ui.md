# Contrat d'interface

| Élément | Règle |
|---|---|
| Carte avec `detail` | `.card.opens` + `button.more[aria-haspopup=dialog]` ; curseur « Ouvrir » |
| Carte sans `detail` | inchangée (`a.card` si destination, sinon lecture seule) |
| `dialog.modal` | nommée, bouton « Fermer », Échap, clic sur le fond ; raccourcis de page ignorés |
| Carrousel | boutons « Projet précédent / suivant », flèches, compteur `n / total` ; absents si un seul |
| Hero | bouton « L'essentiel en 30 secondes » |
| `#faq` | après `#stack`, `<details>` ; hors menu, hors `navLinks` |
