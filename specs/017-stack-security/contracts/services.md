# Contrat — `GET /api/v1/services`
Ajout d'un champ à chaque prestation : `protection: { k, p, scope }[] | null`.
Ancienne API sans ce champ : acceptée. Mention inconnue ou texte absent : liste refusée, comme pour les autres champs.
