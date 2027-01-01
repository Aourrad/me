# Revue de code : 2026-12-31
Relecture par un agent indépendant.

| Gravité | Constat | Suite |
|---|---|---|
| Moyenne | Page quittée pendant l'envoi : la demande déjà enregistrée était proposée à nouveau | corrigé (`ProjectForm.vue`), test ajouté |
| Moyenne | Fiche changée dans la fenêtre d'un projet : retour vers la mauvaise carte | corrigé (`ProjectDialog.vue`), test ajouté |
| Faible | Un ancien clic, hors de l'écran, passait pour le lien suivi | corrigé (`useHomeOrigin.ts`), test ajouté |
| Faible | Aucune confirmation si l'onglet est fermé depuis une autre page que Contact | corrigé (`contact-draft.client.ts`), test ajouté |

Trouvé ensuite par les tests sous charge : la correction de l'ancien clic écartait aussi la carte d'une fiche située hors de l'écran (cas courant sur mobile). Corrigé, test mobile ajouté dans `e2e/etudes.spec.ts`.
