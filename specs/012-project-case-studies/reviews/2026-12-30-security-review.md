# Revue de sécurité — 2026-12-30 (agent `security-reviewer`, lecture seule)

Aucun constat critique, élevé ou moyen. Aucune fuite de brouillon, aucun contournement de la confirmation.

| Gravité | Constat | Suite |
|---|---|---|
| Faible | La confirmation ne couvrait pas la modification d'une étude publiée | Corrigé (T011) |
| Faible | Une étude livrée réapparaît en panne après dépublication | Documenté (README) ; ÉPURE seulement |
| Information | Le dépôt est public : les brouillons livrés y sont lisibles | Limités aux faits déjà en ligne ; consigne dans le README |
| Information | Les adresses des trois brouillons figurent dans le contenu de l'accueil | Accepté : elles ne disent rien de plus que les cartes |

Non vérifié : `npm audit`, `composer audit`.
