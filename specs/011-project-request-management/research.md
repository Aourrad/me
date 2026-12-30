# Research

## R1 IP du visiteur
`docker/edge/_proxy.inc` transmet `$remote_addr` : derrière un terminateur TLS, c'est l'adresse du terminateur. Laravel ne
croit que son voisin (`trustProxies('*')`) et lit l'adresse la plus à droite. **Décision** : module `real_ip` de nginx sur
l'edge, avec le réseau du terminateur dans `EDGE_TRUSTED_PROXY`. Obligatoire en production, pour que FR-003 ne dépende pas d'un oubli. **Écarté** : faire confiance
d'office aux réseaux privés (selon le mode réseau de Docker, un visiteur direct arrive avec l'adresse de la passerelle
et pourrait forger l'en-tête).

## R2 File et planificateur
**Décision** : services `worker` (`queue:work`) et `scheduler` (`schedule:work`), même image que `api`, sans son
`entrypoint` : trois conteneurs ne doivent pas migrer en même temps. **Écarté** : `dispatch()->afterResponse()` (aucune
reprise en cas de panne SMTP).

## R3 Données personnelles dans les journaux
Le message d'une `QueryException` contient les valeurs liées, celui d'une erreur SMTP peut contenir l'adresse. **Décision** :
rapport réduit (classe, SQLSTATE, fichier) pour toute exception portant une `QueryException` ; erreurs d'envoi
interceptées dans la tâche, seule la classe est gardée ; `zend.exception_ignore_args = On`. Le mailer est nommé (`smtp`) :
le mailer par défaut `log` écrirait les messages dans les journaux.

## R4 Export CSV
L'export de Filament exige openspout 4 (alias vers 5, voir 001 R9). **Décision** : `fputcsv` en flux. Cellule commençant par
`= + - @`, tabulation ou retour chariot : préfixée d'une apostrophe.

## R5 Anti double envoi
Contrainte unique sur `submission_id` et `createOrFirst` : deux requêtes simultanées donnent une seule ligne.
L'identifiant est créé à l'ouverture du formulaire et conservé en cas de nouvel essai.

## R6 Sans JavaScript ou avant hydratation
Un envoi natif mettrait les données dans l'URL, donc dans les journaux. **Décision** : `<fieldset disabled>` jusqu'au montage ;
sans script, formulaire masqué (`@media (scripting: none)`) et lien e-mail affiché.

## R7 Bornes de longueur
**Décision** : le serveur les publie avec les listes. **Écarté** : constantes dupliquées et test d'égalité.
