# Mettre à jour un back-office déjà rempli

Saisir juste **après** le déploiement (avant, les nouveaux textes casseraient l'ancienne mise en page de Méthode). Entre-temps, l'état mixte (profil neuf, sections anciennes) est normal. Le déploiement ne change pas les textes en base. Ne jamais lancer `make fresh` : il efface la base. `make seed` ne met pas la home à jour.

## 1. Sauvegarder (hors du dépôt)

```bash
docker compose exec -T db pg_dump -U epure -d epure > ~/epure-avant-003.sql
curl -fsS http://localhost:8000/api/v1/home > ~/home-avant-003.json
```

En production, ajouter `-f docker-compose.yml -f docker-compose.prod.yml` après `docker compose`, adapter l'utilisateur, la base et l'adresse. Vérifier que les deux fichiers ne sont pas vides.

## 2. Saisir

`/admin` → « Contenu de la home ». Copier chaque valeur depuis `shared/home-content.json`, au chemin indiqué. Garder l'ordre des éléments, puis « Enregistrer » une seule fois, à la fin.

| Onglet | Champ | Chemin | Action |
|---|---|---|---|
| À propos | Titre, Introduction | `about.title`, `about.lead` | remplacer |
| Projets | Titre, Introduction | `projets.title`, `projets.lead` | remplacer |
| Projets | 3 projets : Titre, Texte | `projets.items[0..2].h`, `.p` | remplacer |
| Projets | 3 projets : Étiquette, Lien, Image | `.k`, `.href`, `.img` | garder `PROJET · 0x` et `#projets` ; image inchangée |
| Méthode | Titre | `methode.title` | remplacer |
| Méthode | 3 étapes : Texte | `methode.steps[0..2].p` | remplacer (Nom inchangé) |
| IA | Titre, Introduction | `ia.title`, `ia.lead` | remplacer |
| IA | Carte centrale : Étiquette, Titre, Texte, Mots-clés | `ia.hub.k`, `.h`, `.p`, `.tags` | remplacer |
| IA | 5 briques : Étiquette, Titre, Texte, Mots-clés | `ia.nodes[0..4].k`, `.h`, `.p`, `.tags` | remplacer |
| Stack | Titre | `stack.title` | remplacer |
| Stack | 6 technologies : Nom, Description | `stack.items[0..5].k`, `.d` | remplacer |
| Colophon | Texte | `colophon.body` | remplacer (Titre inchangé) |

Profil, footer d'identité, SEO et `/parcours` viennent du code : rien à saisir.

## 3. Vérifier

```bash
curl -fsS http://localhost:8000/api/v1/home | jq -S . | diff - <(jq -S . shared/home-content.json)
```

Aucune ligne = tout est reporté (sauf image ou contenu volontairement différent).

## Revenir en arrière

Ressaisir les valeurs de `~/home-avant-003.json`. Restaurer le fichier SQL remplace toute la base, articles compris : dernier recours.
