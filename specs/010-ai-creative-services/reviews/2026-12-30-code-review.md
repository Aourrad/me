# Revue de code — 2026-12-30 (agent `code-reviewer`, lecture seule)

Aucun constat bloquant.

| Gravité | Constat | Suite |
|---|---|---|
| Important | Le défilement masque la fiche qui tient le focus clavier | Corrigé (T008), test e2e |
| Important | Rien ne prouve que l'admin conserve tous les champs | Corrigé (T008) : enregistrer sans changement rend le même contenu |
| Mineur | Le test « tient à l'écran » compare la boîte, pas son contenu | Corrigé (T008) |
| Mineur | Présélection du formulaire non suivie depuis l'accueil | Corrigé (T008) |
| Mineur | README : paragraphe IA au milieu de Services | Corrigé (T008) |
| Mineur | Passages retenus distingués par la seule couleur ; listes sans rôle | Corrigé (T008) : mention « Retenu », `role="list"` |
| Mineur | Admin : deux champs de l'exemple sourcé sans effet | Corrigé (T008) : aide sur la section |

Limite antérieure au lot : un onglet admin ouvert avant un import, puis enregistré, réécrit l'ancien bloc (version restaurable).
