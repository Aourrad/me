# Modèle de contenu (ajouts, tous facultatifs)

| Champ | Forme | Bornes |
|---|---|---|
| `about.skills` | `{ k, d, tags[] }[]` | 2 à 6 ; k ≤ 40 unique, d ≤ 200, 0 à 6 tags ≤ 30 |
| `projets.items[].detail` | `{ problem, decision, result, tools[], schema? }` | ≤ 400, ≤ 600, ≤ 400 ; 1 à 8 outils ≤ 30 ; `schema` ∈ sso, cicd, rag |
| `faq` | `{ title, items: { q, a }[] }` | titre ≤ 120 ; 1 à 8 ; q ≤ 160 unique, a ≤ 600 |

Champ absent : rien n'est affiché. Côté back-office, un groupe entièrement vide est retiré avant
validation ; un groupe partiellement rempli est refusé.
