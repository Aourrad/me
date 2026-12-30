# Revue de code — 2026-12-30 (agent `code-reviewer`, lecture seule)

1 constat élevé, 4 moyens, 7 faibles. Tous corrigés (T017 à T021).

| Gravité | Constat | Suite |
|---|---|---|
| Élevée | La purge effaçait une demande acceptée puis archivée | Corrigé : une archivée passée par « Acceptée », « En cours » ou « Terminée » est gardée |
| Moyenne | Contenu corrigé après un échec réseau, puis renvoyé : l'API répondait avec l'ancienne demande | Corrigé : nouvel identifiant dès que le contenu change |
| Moyenne | SMTP muet : la tâche était tuée avant de noter l'échec | Corrigé : délai de 15 s |
| Moyenne | Téléphone collé avec des espaces insécables refusé par le serveur | Corrigé |
| Moyenne | La limite par e-mail comptait aussi les envois en échec | Limite retirée de la route ; plafond sur les accusés à la place |
| Faible | Hors HTTPS, `crypto.randomUUID` absent : formulaire désactivé | Corrigé : `getRandomValues` |
| Faible | Dates en UTC dans l'admin, l'export et le graphique | Corrigé : heure de Paris |
| Faible | « Modifier » actif pendant l'envoi | Corrigé |
| Faible | Champ piège nommé `website`, qu'un gestionnaire de profils peut remplir | Corrigé : nom neutre |
| Faible | Limite de 64 Ko contournée par une barre finale | Corrigé |
| Faible | Demandes reçues sans SMTP affichées « En attente » pour toujours | Corrigé : cause notée |
| Faible | Filtre « Prestation » limité aux libellés actuels | Corrigé : libellés des demandes |

Non reproduit : le SMTP muet (délai posé, enchaînement avec le worker non rejoué) et le formulaire en HTTP sur une IP locale.
