# Quickstart : vérifier le lot 011

```bash
npm run typecheck && npm test && npm run build && npm run test:e2e
(cd backend && php artisan test)
```

En développement (`make up`) : formulaire sur http://localhost:3000/contact, e-mails sur http://localhost:8025 (Mailpit),
demandes sur http://localhost:8000/admin.

1. `/contact?type=application-web` : catégorie cochée ; 3 étapes, retour, récapitulatif, modification, envoi, référence affichée.
2. Double clic sur « Envoyer » : une seule ligne dans l'admin.
3. Arrêter `mail`, envoyer : la demande est enregistrée, l'échec se voit dans l'admin.
4. Sans JavaScript ou API arrêtée : lien e-mail à la place du formulaire.
5. Clavier seul, 360×640, thèmes clair et sombre, mouvement réduit.

## Avant la mise en production
Variables : tableau de `backend/README.md`, « Demandes de projets ».
1. `LEGAL_*` : sans elles, le formulaire reste fermé.
2. `EDGE_TRUSTED_PROXY` : réseau du terminateur TLS. Contrôle : deux connexions différentes donnent deux adresses dans
   les journaux de l'edge. Sinon la limite de fréquence est commune à tous les visiteurs.
3. `MAIL_*` : envoyer une demande d'essai, vérifier les deux e-mails, puis la supprimer.
4. Sauvegarde planifiée (`make prod-backup`) et restauration essayée une fois.
